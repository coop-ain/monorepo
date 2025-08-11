import { Component, inject, model, OnChanges, signal, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnnouncementTag, IAnnouncementFilters } from '@shared/src';
import { Divider } from 'primeng/divider';
import { Tag } from '../tag/tag';
import { Button } from 'primeng/button';
import { UtilsService } from '../../../../core/services/utils.service';
import { MobileFilterDrawer } from '../mobile-filter-drawer/mobile-filter-drawer';

@Component({
  selector: 'app-announcement-filters',
  imports: [CommonModule, Divider, Tag, Button, MobileFilterDrawer],
  templateUrl: './announcement-filters.html',
  styleUrl: './announcement-filters.scss',
})
export class AnnouncementFilters implements OnChanges {
  public tags = Object.values(AnnouncementTag);
  public initialFilters: IAnnouncementFilters | undefined;
  public currentFilters = model<IAnnouncementFilters>();
  private readonly utils = inject(UtilsService);
  public isMobile = this.utils.isMobile;
  public isDrawerVisible = signal(false);

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['currentFilters']) {
      const change = changes['currentFilters'];
      if (change.firstChange) {
        this.initialFilters = this.currentFilters();
      } else {
        console.log('Changement suivant', change.currentValue);
      }
    }
  }

  public cycleSortFilter(type: 'sessionDate' | undefined): void {
    const current = this.currentFilters()?.sortDirection;
    let newValue: 'asc' | 'desc';

    // Cycle: desc → asc → desc
    if (!current) {
      newValue = 'desc';
    } else if (current === 'asc') {
      newValue = 'desc';
    } else {
      newValue = 'asc';
    }

    const updatedFilters = {
      ...this.currentFilters(),
      sortBy: type,
      sortDirection: newValue,
      offset: 0,
    };

    this.currentFilters.set(updatedFilters);
  }

  public isTagSelected(tag: AnnouncementTag): boolean {
    return this.currentFilters()?.tags?.includes(tag) ?? false;
  }

  public getSortClass(type: 'sessionDate'): string {
    if (this.currentFilters()?.sortBy === type) {
      return this.currentFilters()?.sortDirection ?? '';
    } else {
      return '';
    }
  }

  public getSortTitle(type: 'sessionDate'): string {
    const sort = this.currentFilters()?.sortDirection ?? '';

    if (sort === 'asc') return `Tri par ${type} croissant`;
    if (sort === 'desc') return `Tri par ${type} décroissant`;
    return `Trier par ${type}`;
  }

  public toggleTag(tag: AnnouncementTag) {
    const current = this.currentFilters()?.tags || [];
    const updated = current.includes(tag) ? current.filter(t => t !== tag) : [...current, tag];

    const updatedFilters = {
      ...this.currentFilters(),
      tags: updated,
      page: 1,
    };

    this.currentFilters.set(updatedFilters);
  }

  public clearAllFilters() {
    this.currentFilters.set(this.initialFilters);
  }

  public hasActiveFilters(): boolean {
    const filters = this.currentFilters();
    if (!filters) return false;

    return (
      filters.sortBy !== this.initialFilters?.sortBy ||
      filters.sortDirection !== this.initialFilters?.sortDirection ||
      (filters.tags?.length ?? 0) > 0 ||
      filters.search !== this.initialFilters?.search ||
      (filters.statuses?.length ?? 0) > 0
    );
  }

  public toggleFilters() {
    this.isDrawerVisible.set(!this.isDrawerVisible());
  }
}
