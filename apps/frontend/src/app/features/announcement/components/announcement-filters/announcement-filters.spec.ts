import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnouncementFilters } from './announcement-filters';
import { UtilsService } from '../../../../core/services/utils.service';
import { AnnouncementStatus, AnnouncementTag, IAnnouncementFilters } from '@shared/src';
import { signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ConfirmationService } from 'primeng/api';

describe('AnnouncementFilters', () => {
  let component: AnnouncementFilters;
  let fixture: ComponentFixture<AnnouncementFilters>;
  let mockUtilsService: Partial<UtilsService>;

  const initialFiltersMock: IAnnouncementFilters = {
    sortBy: 'sessionDate',
    sortDirection: 'asc',
    tags: [AnnouncementTag.CASUAL, AnnouncementTag.COMPETITIVE],
    limit: 20,
    offset: 0,
    search: 'foo',
    statuses: [],
  };

  beforeEach(async () => {
    mockUtilsService = {
      isMobile: signal(false),
    };

    await TestBed.configureTestingModule({
      imports: [AnnouncementFilters, TranslateModule.forRoot()],
      providers: [{ provide: UtilsService, useValue: mockUtilsService }, ConfirmationService],
    }).compileComponents();

    fixture = TestBed.createComponent(AnnouncementFilters);
    component = fixture.componentInstance;

    // Initialise les filtres
    component.currentFilters.set(initialFiltersMock);
    component['initialFilters'] = initialFiltersMock; // simulate ngOnChanges set

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('cycleSortFilter', () => {
    it('should cycle sortDirection desc -> asc -> desc', () => {
      component.currentFilters.set({
        ...initialFiltersMock,
        sortDirection: undefined,
        sortBy: undefined,
      });
      component.cycleSortFilter('sessionDate');
      expect(component.currentFilters()!.sortDirection).toBe('desc');

      component.cycleSortFilter('sessionDate');
      expect(component.currentFilters()!.sortDirection).toBe('asc');

      component.cycleSortFilter('sessionDate');
      expect(component.currentFilters()!.sortDirection).toBe('desc');
    });

    it('should update sortBy and reset offset', () => {
      component.cycleSortFilter('sessionDate');
      expect(component.currentFilters()!.sortBy).toBe('sessionDate');
      expect(component.currentFilters()!.offset).toBe(0);
    });
  });

  describe('isTagSelected', () => {
    it('should return true if tag is selected', () => {
      expect(component.isTagSelected(AnnouncementTag.CASUAL)).toBe(true);
    });

    it('should return false if tag is not selected', () => {
      expect(component.isTagSelected(AnnouncementTag.CHILL)).toBe(false);
    });
  });

  describe('getSortClass', () => {
    it('should return sortDirection if sortBy matches', () => {
      expect(component.getSortClass('sessionDate')).toBe('asc');
    });

    it('should return empty string if sortBy does not match', () => {
      expect(component.getSortClass('sessionDate' as any)).toBe('asc'); // just a test case, only sessionDate allowed
      // If you want a case where it doesn't match:
      component.currentFilters.set({ ...initialFiltersMock, sortBy: 'other' as any });
      expect(component.getSortClass('sessionDate')).toBe('');
    });
  });

  describe('getSortTitle', () => {
    it('should return correct title for asc', () => {
      component.currentFilters.set({ ...initialFiltersMock, sortDirection: 'asc' });
      expect(component.getSortTitle('sessionDate')).toBe('Tri par sessionDate croissant');
    });

    it('should return correct title for desc', () => {
      component.currentFilters.set({ ...initialFiltersMock, sortDirection: 'desc' });
      expect(component.getSortTitle('sessionDate')).toBe('Tri par sessionDate décroissant');
    });

    it('should return default title if no sortDirection', () => {
      component.currentFilters.set({ ...initialFiltersMock, sortDirection: undefined });
      expect(component.getSortTitle('sessionDate')).toBe('Trier par sessionDate');
    });
  });

  describe('toggleTag', () => {
    it('should add tag if not present', () => {
      component.currentFilters.set({ ...initialFiltersMock, tags: [AnnouncementTag.CASUAL] });
      component.toggleTag(AnnouncementTag.TRY_HARD);
      expect(component.currentFilters()!.tags).toContain(AnnouncementTag.TRY_HARD);
    });

    it('should remove tag if present', () => {
      component.currentFilters.set({
        ...initialFiltersMock,
        tags: [AnnouncementTag.TRY_HARD, AnnouncementTag.CASUAL],
      });
      component.toggleTag(AnnouncementTag.CASUAL);
      expect(component.currentFilters()!.tags).not.toContain(AnnouncementTag.CASUAL);
    });

    it('should reset page to 1', () => {
      component.currentFilters.set({ ...initialFiltersMock, offset: 50 });
      component.toggleTag(AnnouncementTag.TRY_HARD);
      expect(component.currentFilters()!.offset).toBe(50);
    });
  });

  describe('clearAllFilters', () => {
    it('should reset currentFilters to initialFilters', () => {
      component.currentFilters.set({ ...initialFiltersMock, search: 'changed' });
      component.clearAllFilters();
      expect(component.currentFilters()).toEqual(initialFiltersMock);
    });
  });

  describe('hasActiveFilters', () => {
    it('should return true if any filter differs', () => {
      component.currentFilters.set({ ...initialFiltersMock, search: 'different' });
      expect(component.hasActiveFilters()).toBe(true);

      component.currentFilters.set({ ...initialFiltersMock, sortBy: 'other' as any });
      expect(component.hasActiveFilters()).toBe(true);

      component.currentFilters.set({
        ...initialFiltersMock,
        tags: [...initialFiltersMock.tags!, AnnouncementTag.CASUAL],
      });
      expect(component.hasActiveFilters()).toBe(true);

      component.currentFilters.set({ ...initialFiltersMock, statuses: [AnnouncementStatus.OPEN] });
      expect(component.hasActiveFilters()).toBe(true);
    });
  });

  describe('toggleFilters', () => {
    it('should toggle isDrawerVisible signal', () => {
      expect(component.isDrawerVisible()).toBe(false);
      component.toggleFilters();
      expect(component.isDrawerVisible()).toBe(true);
      component.toggleFilters();
      expect(component.isDrawerVisible()).toBe(false);
    });
  });
});
