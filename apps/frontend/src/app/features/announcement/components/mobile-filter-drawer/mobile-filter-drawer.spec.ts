import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Renderer2 } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { MobileFilterDrawer } from './mobile-filter-drawer';
import { AnnouncementTag } from '@shared/src';

describe('MobileFilterDrawer', () => {
  let component: MobileFilterDrawer;
  let fixture: ComponentFixture<MobileFilterDrawer>;
  let renderer: jest.Mocked<Renderer2>;

  const mockFilters = {
    tags: [AnnouncementTag.CASUAL],
    sortBy: 'sessionDate' as const,
    sortDirection: 'asc' as const,
  };

  beforeEach(async () => {
    const rendererMock = {
      addClass: jest.fn(),
      removeClass: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [MobileFilterDrawer, TranslateModule.forRoot()],
      providers: [{ provide: Renderer2, useValue: rendererMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(MobileFilterDrawer);
    component = fixture.componentInstance;
    renderer = TestBed.inject(Renderer2) as jest.Mocked<Renderer2>;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close drawer on escape key', () => {
    component.visible.set(true);
    component.onEscape();
    expect(component.visible()).toBe(false);
  });

  it('should not close drawer on escape when not visible', () => {
    component.visible.set(false);
    component.onEscape();
    expect(component.visible()).toBe(false);
  });

  it('should close drawer on backdrop click', () => {
    component.visible.set(true);
    const target = document.createElement('div');
    const event = {
      target,
      currentTarget: target,
    } as unknown as Event;

    component.onBackdropClick(event);
    expect(component.visible()).toBe(false);
  });

  it('should not close drawer when clicking inside', () => {
    component.visible.set(true);
    const event = {
      target: document.createElement('div'),
      currentTarget: document.createElement('div'),
    } as unknown as Event;

    component.onBackdropClick(event);
    expect(component.visible()).toBe(true);
  });

  it('should emit sort cycle event', () => {
    const spy = jest.spyOn(component.sortCycle, 'emit');
    component.onSortCycle('sessionDate');
    expect(spy).toHaveBeenCalledWith('sessionDate');
  });

  it('should emit tag toggle event', () => {
    const spy = jest.spyOn(component.tagToggle, 'emit');
    component.onTagToggle(AnnouncementTag.CASUAL);
    expect(spy).toHaveBeenCalledWith(AnnouncementTag.CASUAL);
  });

  it('should emit clear filters event', () => {
    const spy = jest.spyOn(component.clearFilters, 'emit');
    component.onClearFilters();
    expect(spy).toHaveBeenCalled();
  });

  it('should check if tag is selected', () => {
    component.currentFilters.set(mockFilters);
    expect(component.isTagSelected(AnnouncementTag.CASUAL)).toBe(true);
    expect(component.isTagSelected(AnnouncementTag.COMPETITIVE)).toBe(false);
  });

  it('should return false when no filters', () => {
    component.currentFilters.set(undefined);
    expect(component.isTagSelected(AnnouncementTag.CASUAL)).toBe(false);
  });

  it('should get sort class when sort matches', () => {
    component.currentFilters.set(mockFilters);
    expect(component.getSortClass('sessionDate')).toBe('asc');
  });

  it('should return empty string when sort does not match', () => {
    component.currentFilters.set({ ...mockFilters, sortBy: undefined });
    expect(component.getSortClass('sessionDate')).toBe('');
  });

  it('should get sort title for ascending', () => {
    component.currentFilters.set(mockFilters);
    expect(component.getSortTitle('sessionDate')).toBe('Tri par sessionDate croissant');
  });

  it('should get sort title for descending', () => {
    component.currentFilters.set({ ...mockFilters, sortDirection: 'desc' });
    expect(component.getSortTitle('sessionDate')).toBe('Tri par sessionDate décroissant');
  });

  it('should get default sort title', () => {
    component.currentFilters.set({ ...mockFilters, sortDirection: undefined });
    expect(component.getSortTitle('sessionDate')).toBe('Trier par sessionDate');
  });
});
