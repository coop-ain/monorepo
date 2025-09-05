import {
  Component,
  computed,
  inject,
  input,
  OnChanges,
  output,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnnouncementCard } from '../announcement-card/announcement-card';
import { AnnouncementStore } from '../../stores/announcement.store';
import { IAnnouncementFilters } from '@shared/src';
import { TranslatePipe } from '@ngx-translate/core';
import { ProgressSpinner } from 'primeng/progressspinner';

@Component({
  selector: 'app-game-announcement-list',
  imports: [CommonModule, AnnouncementCard, TranslatePipe, ProgressSpinner],
  templateUrl: './game-announcement-list.html',
  styleUrl: './game-announcement-list.scss',
})
export class GameAnnouncementList implements OnChanges {
  public filters = input.required<IAnnouncementFilters>();
  public gameId = input.required<string>();
  private readonly announcementStore = inject(AnnouncementStore);
  public announcements = computed(() =>
    this.announcementStore.searchGameAnnouncementResource.value()
  );
  public isLoading = computed(() =>
    this.announcementStore.searchGameAnnouncementResource.isLoading()
  );
  public clickDetail = output<string>();

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['filters']) {
      if (this.gameId) {
        this.announcementStore.searchGameAnnouncements({
          ...this.filters(),
          gameId: this.gameId(),
        });
      }
    }
  }
  public titleTranslationKey(): string {
    const nbAnnouncements = this.announcements()?.data?.length ?? 0;
    if (nbAnnouncements === 0) return 'announcement.list.title.zero';
    if (nbAnnouncements === 1) return 'announcement.list.title.one';
    return 'announcement.list.title.several';
  }

  public getStatusTextI18nKey(): string {
    const nbAnnouncements = this.announcements()?.data?.length ?? 0;
    if (this.isLoading()) return 'announcement.list.loading';
    else if (nbAnnouncements > 0 || (nbAnnouncements === 0 && this.areAnnouncementsFiltered()))
      return this.titleTranslationKey();
    return 'announcement.list.noAnnouncements';
  }

  public areAnnouncementsFiltered(): boolean {
    const filters = this.filters();
    if (!filters) return false;
    if (!filters.tags) return false;
    return filters.tags.length > 0;
  }
}
