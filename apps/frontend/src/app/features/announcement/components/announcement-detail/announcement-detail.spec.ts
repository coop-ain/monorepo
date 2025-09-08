import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { AnnouncementDetail } from './announcement-detail';
import { AnnouncementStore } from '../../stores/announcement.store';
import { UtilsService } from '../../../../core/services/utils.service';
import { Router } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { signal } from '@angular/core';

describe('AnnouncementDetail', () => {
  let component: AnnouncementDetail;
  let store: jest.Mocked<AnnouncementStore>;
  let utils: jest.Mocked<UtilsService>;
  let router: jest.Mocked<Router>;

  const baseAnnouncement = {
    id: '123',
    canJoin: true,
    canLeave: false,
    canEdit: true,
    canCancel: false,
    nbParticipants: 2,
    nbWantedPlayers: 4,
    status: 'OPEN',
    sessionDate: 1_000_000,
  };

  beforeEach(() => {
    router = { url: '/some/path?foo=bar' } as any;
    const announcementIdMock = Object.assign(
      jest.fn(() => 'abc123'),
      { set: jest.fn() }
    );
    store = {
      isLoadingDetails: jest.fn(() => false),
      announcementDetails: jest.fn(() => null),
      detailsError: jest.fn(() => null),
      joinAnnouncement: jest.fn(() => ({ subscribe: jest.fn() })) as any,
      leaveAnnouncement: jest.fn(() => ({ subscribe: jest.fn() })) as any,
      triggerEditAnnouncement: jest.fn(),
      cancelAnnouncement: jest.fn(() => ({ subscribe: jest.fn() })) as any,
      announcementId: announcementIdMock,
      loadAnnouncementDetails: jest.fn(),
      clearAnnouncementId: jest.fn(),
    } as unknown as jest.Mocked<AnnouncementStore>;

    utils = {
      translate: jest.fn((key, params) => `${key} ${JSON.stringify(params)}`),
      showConfirmDialog: jest.fn(),
      showErrorToast: jest.fn(),
      showSuccessToast: jest.fn(),
      showInfoToast: jest.fn(),
    } as unknown as jest.Mocked<UtilsService>;

    // Mock Clipboard
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: jest.fn().mockResolvedValue(undefined),
      },
      configurable: true,
    });

    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [
        { provide: AnnouncementStore, useValue: store },
        { provide: UtilsService, useValue: utils },
        { provide: Router, useValue: router },
        provideNoopAnimations(),
      ],
    });
    const fixture = TestBed.createComponent(AnnouncementDetail);
    component = fixture.componentInstance;
    (component as any).announcementId = announcementIdMock;
    (component as any).announcement = jest.fn(() => ({ ...baseAnnouncement }));
    (component as any).announcementWithRelations = jest.fn(() => ({
      ...baseAnnouncement,
      extra: 'data',
    }));
  });

  describe('constructor effects', () => {
    it('should call loadAnnouncementDetails when id and visible are truthy', () => {
      const fixture = TestBed.createComponent(AnnouncementDetail);

      // on set les inputs requis AVANT le premier detectChanges()
      fixture.componentRef.setInput('announcementId', 'abc123');
      fixture.componentRef.setInput('visible', true);

      const instance = fixture.componentInstance;
      const spy = jest.spyOn(instance as any, 'loadAnnouncementDetails');

      fixture.detectChanges(); // maintenant l’effet s’exécute

      expect(spy).toHaveBeenCalledWith('abc123');
    });

    it('should NOT call loadAnnouncementDetails when id is falsy', () => {
      const fixture = TestBed.createComponent(AnnouncementDetail);

      fixture.componentRef.setInput('announcementId', null as any);
      fixture.componentRef.setInput('visible', true);

      const instance = fixture.componentInstance;
      const spy = jest.spyOn(instance as any, 'loadAnnouncementDetails');

      fixture.detectChanges();

      expect(spy).not.toHaveBeenCalled();
    });

    it('should show error toast and hide when error becomes truthy', () => {
      const errSig = signal<string | null>(null);
      (store.detailsError as unknown as jest.Mock).mockImplementation(() => errSig());

      const fixture = TestBed.createComponent(AnnouncementDetail);

      // donner un id valide pour ne pas trigger NG0950
      fixture.componentRef.setInput('announcementId', 'abc123');
      fixture.componentRef.setInput('visible', true);

      const instance = fixture.componentInstance;
      const onHideSpy = jest.spyOn(instance as any, 'onHide');

      fixture.detectChanges(); // premier run sans erreur

      // simule une erreur
      errSig.set('boom');
      fixture.detectChanges();

      expect(utils.translate).toHaveBeenCalledWith('announcement.detail.notFound');
      expect(utils.showErrorToast).toHaveBeenCalledWith('announcement.detail.notFound undefined');
      expect(onHideSpy).toHaveBeenCalled();
    });
  });

  describe('getProgressPercentage', () => {
    it('should calculate progress percentage normally', () => {
      expect((component as any).getProgressPercentage()).toBe(50);
    });

    it('should return 0 if nbWantedPlayers is 0', () => {
      (component as any).announcement = jest.fn(() => ({
        ...baseAnnouncement,
        nbWantedPlayers: 0,
      }));
      expect((component as any).getProgressPercentage()).toBe(0);
    });

    it('should return 0 if announcement is null', () => {
      (component as any).announcement = jest.fn(() => null);
      expect((component as any).getProgressPercentage()).toBe(0);
    });
    it('should cap progress percentage at 100 if current > total', () => {
      (component as any).announcement = jest.fn(() => ({
        ...baseAnnouncement,
        nbParticipants: 10,
        nbWantedPlayers: 4,
      }));
      expect((component as any).getProgressPercentage()).toBe(100);
    });
  });

  describe('getStatusClass', () => {
    it('should return status-open for OPEN', () => {
      expect((component as any).getStatusClass()).toBe('status-open');
    });

    it('should return empty string if no announcement', () => {
      (component as any).announcement = jest.fn(() => null);
      expect((component as any).getStatusClass()).toBe('');
    });

    it('should return status-lowercase for any status', () => {
      (component as any).announcement = jest.fn(() => ({ status: 'CLOSED' }));
      expect((component as any).getStatusClass()).toBe('status-closed');
    });
  });

  describe('onJoin', () => {
    it('should call joinAnnouncement if canJoin', () => {
      (component as any).onJoin();
      expect(store.joinAnnouncement).toHaveBeenCalledWith('123');
    });

    it('should not call joinAnnouncement if cannot join', () => {
      (component as any).announcement = jest.fn(() => ({ ...baseAnnouncement, canJoin: false }));
      (component as any).onJoin();
      expect(store.joinAnnouncement).not.toHaveBeenCalled();
    });
  });

  describe('onLeave', () => {
    it('should not call leaveAnnouncement if cannot leave', () => {
      (component as any).announcement = jest.fn(() => ({ id: '123', canLeave: false }));
      (component as any).onLeave();
      expect(store.leaveAnnouncement).not.toHaveBeenCalled();
      expect(utils.showConfirmDialog).not.toHaveBeenCalled();
    });

    it('should call showConfirmDialog if canLeave', () => {
      (component as any).announcement = jest.fn(() => ({ id: '123', canLeave: true }));
      utils.showConfirmDialog.mockResolvedValue(false); // Simulate user canceling

      (component as any).onLeave();

      expect(utils.showConfirmDialog).toHaveBeenCalledWith(
        expect.stringContaining('leave') // ou le message exact si tu le connais
      );
    });

    it('should call leaveAnnouncement if user confirms', async () => {
      (component as any).announcement = jest.fn(() => ({ id: '123', canLeave: true }));
      utils.showConfirmDialog.mockResolvedValue(true); // User confirms

      await (component as any).onLeave();

      expect(store.leaveAnnouncement).toHaveBeenCalledWith('123');
    });

    it('should not call leaveAnnouncement if user cancels', async () => {
      (component as any).announcement = jest.fn(() => ({ id: '123', canLeave: true }));
      utils.showConfirmDialog.mockResolvedValue(false); // User cancels

      await (component as any).onLeave();

      expect(store.leaveAnnouncement).not.toHaveBeenCalled();
    });
  });

  describe('onEdit', () => {
    it('should trigger edit and hide', () => {
      const hideSpy = jest.spyOn(component as any, 'onHide');
      (component as any).onEdit();
      expect(store.triggerEditAnnouncement).toHaveBeenCalledWith(
        expect.objectContaining({ extra: 'data' })
      );
      expect(hideSpy).toHaveBeenCalled();
    });

    it('should not trigger edit if announcementWithRelations is null', () => {
      (component as any).announcementWithRelations = jest.fn(() => null);
      (component as any).onEdit();
      expect(store.triggerEditAnnouncement).not.toHaveBeenCalled();
    });
  });

  describe('onCancel', () => {
    it('should not call cancelAnnouncement if cannot cancel', () => {
      (component as any).announcement = jest.fn(() => ({ id: '123', canCancel: false }));
      (component as any).onCancel();
      expect(store.cancelAnnouncement).not.toHaveBeenCalled();
      expect(utils.showConfirmDialog).not.toHaveBeenCalled();
    });

    it('should call showConfirmDialog if canCancel', () => {
      (component as any).announcement = jest.fn(() => ({ id: '123', canCancel: true }));
      utils.showConfirmDialog.mockResolvedValue(false);

      (component as any).onCancel();

      expect(utils.showConfirmDialog).toHaveBeenCalledWith(
        expect.stringContaining('cancel') // ou le message exact
      );
    });

    it('should call cancelAnnouncement if user confirms', async () => {
      (component as any).announcement = jest.fn(() => ({ id: '123', canCancel: true }));
      utils.showConfirmDialog.mockResolvedValue(true); // User confirms

      await (component as any).onCancel();

      expect(store.cancelAnnouncement).toHaveBeenCalledWith('123');
    });

    it('should not call cancelAnnouncement if user cancels', async () => {
      (component as any).announcement = jest.fn(() => ({ id: '123', canCancel: true }));
      utils.showConfirmDialog.mockResolvedValue(false); // User cancels

      await (component as any).onCancel();

      expect(store.cancelAnnouncement).not.toHaveBeenCalled();
    });
  });

  describe('getPlayersCountText', () => {
    it('should call translate with correct params', () => {
      (component as any).getPlayersCountText();
      expect(utils.translate).toHaveBeenCalledWith('announcement.card.players.count', {
        current: '2',
        total: '4',
      });
    });

    it('should return empty string if announcement is missing', () => {
      (component as any).announcement = jest.fn(() => null);
      const result = (component as any).getPlayersCountText();
      expect(result).toBe('');
      expect(utils.translate).not.toHaveBeenCalled();
    });
  });

  describe('loadAnnouncementDetails', () => {
    it('should call store.loadAnnouncementDetails with id', () => {
      (component as any).announcementStore = store;
      (component as any).loadAnnouncementDetails('abc');
      expect(store.loadAnnouncementDetails).toHaveBeenCalledWith('abc');
    });

    it('should not call if id is falsy', () => {
      (component as any).loadAnnouncementDetails('');
      expect(store.loadAnnouncementDetails).not.toHaveBeenCalled();
    });
  });
  describe('Additional AnnouncementDetail methods', () => {
    beforeEach(() => {
      // Reset mocks before each
      jest.clearAllMocks();

      // Valeurs par défaut
      (component as any).announcement = jest.fn(() => ({
        sessionDate: 1_000_000,
        estimatedDuration: 1.5,
        canJoin: true,
        canEdit: false,
        canLeave: true,
        canCancel: false,
      }));

      (component as any).participants = jest.fn(() => ['p1', 'p2', 'p3', 'p4', 'p5']);
      (component as any).nbDisplayedPlayers = 3;

      (component as any).owner = jest.fn(() => ({ displayName: 'OwnerName' }));
      (component as any).game = jest.fn(() => ({ name: 'GameName' }));
    });

    describe('getDateTimeAttribute', () => {
      it('should return ISO string based on sessionDate', () => {
        const iso = (component as any).getDateTimeAttribute();
        expect(typeof iso).toBe('string');
        expect(iso).toContain('T');
      });

      it('should return empty string if no announcement', () => {
        (component as any).announcement = jest.fn(() => null);
        expect((component as any).getDateTimeAttribute()).toBe('');
      });
    });

    describe('getOverDiplayLimitPlayersCount', () => {
      it('should return count of players over display limit as string', () => {
        expect((component as any).getOverDiplayLimitPlayersCount()).toBe('2');
      });

      it('should return "0" if participants is null', () => {
        (component as any).participants = jest.fn(() => null);
        expect((component as any).getOverDiplayLimitPlayersCount()).toBe('0');
      });
    });

    describe('getDurationText', () => {
      it('should return "notSpecified" if no estimatedDuration', () => {
        (component as any).announcement = jest.fn(() => ({ estimatedDuration: undefined }));
        (component as any).getDurationText();
        expect(utils.translate).toHaveBeenCalledWith('announcement.detail.duration.notSpecified');
      });

      it('should return "oneHour" if estimatedDuration is 1', () => {
        (component as any).announcement = jest.fn(() => ({ estimatedDuration: 1 }));
        (component as any).getDurationText();
        expect(utils.translate).toHaveBeenCalledWith('announcement.detail.duration.oneHour');
      });

      it('should return minutes if estimatedDuration < 1', () => {
        (component as any).announcement = jest.fn(() => ({ estimatedDuration: 0.5 }));
        (component as any).getDurationText();
        expect(utils.translate).toHaveBeenCalledWith('announcement.detail.duration.minutes', {
          minutes: '30',
        });
      });

      it('should return hours if estimatedDuration > 1', () => {
        (component as any).announcement = jest.fn(() => ({ estimatedDuration: 3 }));
        (component as any).getDurationText();
        expect(utils.translate).toHaveBeenCalledWith('announcement.detail.duration.hours', {
          hours: '3',
        });
      });
    });

    describe('canJoin, canEdit, canLeave, canCancel', () => {
      it('should return correct boolean for canJoin', () => {
        expect((component as any).canJoin()).toBe(true);
        (component as any).announcement = jest.fn(() => null);
        expect((component as any).canJoin()).toBe(false);
      });

      it('should return correct boolean for canEdit', () => {
        expect((component as any).canEdit()).toBe(false);
        (component as any).announcement = jest.fn(() => null);
        expect((component as any).canEdit()).toBe(false);
      });

      it('should return correct boolean for canLeave', () => {
        expect((component as any).canLeave()).toBe(true);
        (component as any).announcement = jest.fn(() => null);
        expect((component as any).canLeave()).toBe(false);
      });

      it('should return correct boolean for canCancel', () => {
        expect((component as any).canCancel()).toBe(false);
        (component as any).announcement = jest.fn(() => null);
        expect((component as any).canCancel()).toBe(false);
      });
    });

    describe('getDetailAriaLabel', () => {
      it('should return translated aria label with owner and game', () => {
        (component as any).getDetailAriaLabel();
        expect(utils.translate).toHaveBeenCalledWith('announcement.detail.aria.detail', {
          username: 'OwnerName',
          game: 'GameName',
        });
      });

      it('should return empty string if owner or game missing', () => {
        (component as any).owner = jest.fn(() => null);
        expect((component as any).getDetailAriaLabel()).toBe('');
        (component as any).owner = jest.fn(() => ({ displayName: 'OwnerName' }));
        (component as any).game = jest.fn(() => null);
        expect((component as any).getDetailAriaLabel()).toBe('');
      });
    });

    describe('getAvatarAlt', () => {
      it('should return translated avatar alt text', () => {
        (component as any).getAvatarAlt();
        expect(utils.translate).toHaveBeenCalledWith('announcement.card.aria.avatar', {
          username: 'OwnerName',
        });
      });

      it('should return empty string if owner missing', () => {
        (component as any).owner = jest.fn(() => null);
        expect((component as any).getAvatarAlt()).toBe('');
      });
    });
    describe('shareAnnouncement', () => {
      it('should copy URL to clipboard and show toast', async () => {
        await component.shareAnnouncement();

        const expectedUrl = `${window.location.origin}/some/path?announcement=abc123`;

        expect(navigator.clipboard.writeText).toHaveBeenCalledWith(expectedUrl);
        expect(utils.translate).toHaveBeenCalledWith('common.copySuccess');
        expect(utils.showInfoToast).toHaveBeenCalledWith('common.copySuccess undefined');
      });

      it('should handle router url without query params', async () => {
        Object.defineProperty(router, 'url', {
          get: () => '/other/path',
          configurable: true,
        });

        await component.shareAnnouncement();

        const expectedUrl = `${window.location.origin}/other/path?announcement=abc123`;
        expect(navigator.clipboard.writeText).toHaveBeenCalledWith(expectedUrl);
      });

      it('should show error message if clipboard copy fail', async () => {
        (navigator.clipboard.writeText as jest.Mock).mockRejectedValueOnce(
          new Error('Clipboard error')
        );
        await component.shareAnnouncement();
        expect(utils.translate).toHaveBeenCalledWith('common.copyError');
        expect(utils.showErrorToast).toHaveBeenCalledWith('common.copyError undefined');
      });
    });
  });
});
