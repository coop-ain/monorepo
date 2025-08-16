import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameAnnouncementList } from './game-announcement-list';
import { provideHttpClient } from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { TranslateModule } from '@ngx-translate/core';
import { AnnouncementTag, IAnnouncementFilters } from '@shared/src';
import { signal } from '@angular/core';
import { AnnouncementStore } from '@frontend/src/app/features/announcement/stores/announcement.store';

describe('GameAnnouncementList', () => {
  let component: GameAnnouncementList;
  let fixture: ComponentFixture<GameAnnouncementList>;
  let mockAnnouncementStore: any;
  const gameId = '1';
  const mockedFiltersSig = signal<IAnnouncementFilters>({});
  const mockAnnouncementValueSig = signal<any>({
    data: [],
  });
  const mockIsAnnouncementResourceLoadingSig = signal<boolean>(false);

  beforeEach(async () => {
    mockAnnouncementStore = {
      searchGameAnnouncements: jest.fn(),
      searchGameAnnouncementResource: {
        value: () => mockAnnouncementValueSig(),
        isLoading: () => mockIsAnnouncementResourceLoadingSig(),
        error: jest.fn().mockReturnValue(null),
      },
    };
    await TestBed.configureTestingModule({
      imports: [GameAnnouncementList, TranslateModule.forRoot()],
      providers: [
        provideHttpClient(),
        MessageService,
        { provide: AnnouncementStore, useValue: mockAnnouncementStore },
      ],
    }).compileComponents();

    mockedFiltersSig.set({
      limit: 20,
      offset: 0,
      tags: [],
      statuses: [],
      search: '',
      sortBy: 'sessionDate',
      sortDirection: 'asc',
    });

    fixture = TestBed.createComponent(GameAnnouncementList);
    fixture.componentRef.setInput('filters', mockedFiltersSig());
    fixture.componentRef.setInput('gameId', gameId);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  afterEach(() => {
    fixture.destroy();
    mockedFiltersSig.set({});
    mockAnnouncementValueSig.set({
      data: [],
    });
    mockIsAnnouncementResourceLoadingSig.set(false);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  describe('titleTranslationKey', () => {
    it('should return zero key results if no results', () => {
      mockAnnouncementValueSig.set({
        data: [],
      });
      const title = component.titleTranslationKey();
      expect(title).toBe('announcement.list.title.zero');
    });
    it('should return one key result if one result', () => {
      mockAnnouncementValueSig.set({
        data: [{ id: 1 }],
      });
      const title = component.titleTranslationKey();
      expect(title).toBe('announcement.list.title.one');
    });
    it('should return several key result if several results', () => {
      mockAnnouncementValueSig.set({
        data: [{ id: 1 }, { id: 2 }],
      });
      const title = component.titleTranslationKey();
      expect(title).toBe('announcement.list.title.several');
    });
  });

  describe('areAnnouncementsFiltered', () => {
    it('should return true if there is at least a tag in filters', () => {
      mockedFiltersSig.set({
        ...mockedFiltersSig(),
        tags: [AnnouncementTag.CHILL],
      });
      fixture.componentRef.setInput('filters', mockedFiltersSig());
      fixture.detectChanges();
      expect(component.areAnnouncementsFiltered()).toBe(true);
    });
    it('should return false is no tags in filters', () => {
      mockedFiltersSig.set({
        ...mockedFiltersSig(),
        tags: [],
      });
      fixture.componentRef.setInput('filters', mockedFiltersSig());
      fixture.detectChanges();
      expect(component.areAnnouncementsFiltered()).toBe(false);
    });
  });

  describe('getStatusTextI18nKey', () => {
    it('should show loading translation key if loading is true', () => {
      mockIsAnnouncementResourceLoadingSig.set(true);
      fixture.detectChanges();
      const key = component.getStatusTextI18nKey();
      expect(key).toBe('announcement.list.loading');
    });
    it('should show noAnnouncements key if no data and no filters', () => {
      mockIsAnnouncementResourceLoadingSig.set(false);
      mockAnnouncementValueSig.set({ data: [] });
      const spy = jest.spyOn(component, 'titleTranslationKey');
      fixture.detectChanges();
      const key = component.getStatusTextI18nKey();
      expect(key).toBe('announcement.list.noAnnouncements');
      expect(spy).not.toHaveBeenCalled();
    });

    it('should return a key from titleTranslationKey', () => {
      mockAnnouncementValueSig.set({ data: [{ id: 1 }] });
      const spy = jest.spyOn(component, 'titleTranslationKey');
      component.getStatusTextI18nKey();
      expect(spy).toHaveBeenCalled();
    });
  });
});
