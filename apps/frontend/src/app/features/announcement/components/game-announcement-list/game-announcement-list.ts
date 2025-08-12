import { Component, computed, inject, input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnnouncementCard } from '../announcement-card/announcement-card';
import { AnnouncementStore } from '../../stores/announcement.store';
import { IAnnouncementFilters } from '@shared/src';

@Component({
  selector: 'app-game-announcement-list',
  imports: [CommonModule, AnnouncementCard],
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
}
