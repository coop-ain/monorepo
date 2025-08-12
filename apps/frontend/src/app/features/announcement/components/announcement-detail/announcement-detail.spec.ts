import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { AnnouncementDetail } from './announcement-detail';
import { AnnouncementStore } from '../../stores/announcement.store';
import { UtilsService } from '../../../../core/services/utils.service';

describe('AnnouncementDetail', () => {
  let component: AnnouncementDetail;
  let store: jest.Mocked<AnnouncementStore>;
  let utils: jest.Mocked<UtilsService>;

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
    store = {
      isLoadingDetails: jest.fn(() => false),
      announcementDetails: jest.fn(() => null),
      detailsError: jest.fn(() => null),
      joinAnnouncement: jest.fn(() => ({ subscribe: jest.fn() })) as any,
      leaveAnnouncement: jest.fn(() => ({ subscribe: jest.fn() })) as any,
      triggerEditAnnouncement: jest.fn(),
      cancelAnnouncement: jest.fn(() => ({ subscribe: jest.fn() })) as any,
      announcementId: Object.assign(
        jest.fn(() => null),
        { set: jest.fn() }
      ),
      loadAnnouncementDetails: jest.fn(),
    } as unknown as jest.Mocked<AnnouncementStore>;

    utils = {
      translate: jest.fn((key, params) => `${key} ${JSON.stringify(params)}`),
      showConfirmToast: jest.fn(),
      showStickyErrorToast: jest.fn(),
      showSuccessToast: jest.fn(),
    } as unknown as jest.Mocked<UtilsService>;

    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [
        { provide: AnnouncementStore, useValue: store },
        { provide: UtilsService, useValue: utils },
      ],
    });

    component = TestBed.createComponent(AnnouncementDetail).componentInstance;
    (component as any).announcement = jest.fn(() => ({ ...baseAnnouncement }));
    (component as any).announcementWithRelations = jest.fn(() => ({
      ...baseAnnouncement,
      extra: 'data',
    }));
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

  describe('onHide', () => {
    it('should emit visibleChange false', () => {
      component.visibleChange = { emit: jest.fn() } as any;
      (component as any).onHide();
      expect(component.visibleChange.emit).toHaveBeenCalledWith(false);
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
    it('should call leaveAnnouncement if canLeave', () => {
      (component as any).announcement = jest.fn(() => ({ id: '123', canLeave: true }));
      (component as any).onLeave();
      expect(store.leaveAnnouncement).toHaveBeenCalledWith('123');
    });

    it('should not call leaveAnnouncement if cannot leave', () => {
      (component as any).announcement = jest.fn(() => ({ id: '123', canLeave: false }));
      (component as any).onLeave();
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
    });

    it('should cancel if confirm toast returns true', () => {
      (component as any).announcement = jest.fn(() => ({ id: '123', canCancel: true }));
      utils.showConfirmToast.mockImplementation((_msg, cb) => cb(true));
      (component as any).onCancel();
      expect(store.cancelAnnouncement).toHaveBeenCalledWith('123');
    });

    it('should not cancel if confirm toast returns false', () => {
      (component as any).announcement = jest.fn(() => ({ id: '123', canCancel: true }));
      utils.showConfirmToast.mockImplementation((_msg, cb) => cb(false));
      (component as any).onCancel();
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
  });
});
