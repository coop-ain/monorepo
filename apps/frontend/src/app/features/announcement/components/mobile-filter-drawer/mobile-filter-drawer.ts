import {
  Component,
  effect,
  HostListener,
  inject,
  input,
  model,
  output,
  Renderer2,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { AnnouncementTag, IAnnouncementFilters } from '@shared/src';
import { Tag } from '../tag/tag';

@Component({
  selector: 'app-mobile-filter-drawer',
  imports: [CommonModule, TranslatePipe, Tag],
  templateUrl: './mobile-filter-drawer.html',
  styleUrl: './mobile-filter-drawer.scss',
})
export class MobileFilterDrawer {
  public visible = model<boolean>(false);
  public currentFilters = model<IAnnouncementFilters>();
  public tags = input<AnnouncementTag[]>([]);
  public hasActiveFilters = input<boolean>(false);

  public sortCycle = output<'sessionDate'>();
  public tagToggle = output<AnnouncementTag>();
  public clearFilters = output<void>();

  private readonly renderer = inject(Renderer2);

  public constructor() {
    // Effect pour gérer la classe CSS globale
    effect(() => {
      if (this.visible()) {
        this.renderer.addClass(document.body, 'mobile-drawer-open');
      } else {
        this.renderer.removeClass(document.body, 'mobile-drawer-open');
      }
    });
  }

  @HostListener('document:keydown.escape')
  public onEscape(): void {
    if (this.visible()) {
      this.visible.set(false);
    }
  }

  public onBackdropClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.visible.set(false);
    }
  }

  public onSortCycle(type: 'sessionDate'): void {
    this.sortCycle.emit(type);
  }

  public onTagToggle(tag: AnnouncementTag): void {
    this.tagToggle.emit(tag);
  }

  public onClearFilters(): void {
    this.clearFilters.emit();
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
}
