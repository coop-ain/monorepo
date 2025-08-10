import { Component, computed, inject, input, OnInit } from '@angular/core';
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
export class GameAnnouncementList implements OnInit {
  private readonly announcementStore = inject(AnnouncementStore);
  public gameId = input.required<string>();
  public announcements = computed(() =>
    this.announcementStore.searchGameAnnouncementResource.value()
  );

  public baseFilters: IAnnouncementFilters & {
    gameId: string | undefined;
  } = {
    gameId: undefined,
    limit: 20,
    offset: 0,
    tags: [],
    statuses: [],
    search: '',
    sortBy: 'sessionDate',
    sortDirection: 'asc',
  };

  public ngOnInit(): void {
    if (this.gameId) {
      this.baseFilters.gameId = this.gameId();
      this.announcementStore.searchGameAnnouncements(this.baseFilters);
    }
  }
}
