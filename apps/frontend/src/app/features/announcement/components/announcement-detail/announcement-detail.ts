import { Component, computed, effect, inject, input, OnDestroy, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { TranslateModule } from '@ngx-translate/core';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { Tag } from '../tag/tag';
import { UtilsService } from '../../../../core/services/utils.service';
import { AnnouncementStore } from '../../stores/announcement.store';
import { DateFormatPipe } from '../../../../core/pipes/date-format.pipe';
import { AvatarGroup } from 'primeng/avatargroup';
import { Avatar } from 'primeng/avatar';

@Component({
  selector: 'app-announcement-detail',
  imports: [
    CommonModule,
    DialogModule,
    ButtonModule,
    DividerModule,
    TranslateModule,
    ProgressSpinnerModule,
    Tag,
    DateFormatPipe,
    AvatarGroup,
    Avatar,
  ],
  templateUrl: './announcement-detail.html',
  styleUrl: './announcement-detail.scss',
})
export class AnnouncementDetail implements OnDestroy {
  public announcementId = input.required<string>();
  public visible = input<boolean>(false);

  public visibleChange = output<boolean>();
  public join = output<string>();
  public edit = output<string>();
  public viewProfile = output<string>();
  public readonly announcement = computed(() => this.announcementWithRelations()?.announcement);
  public readonly owner = computed(() => this.announcementWithRelations()?.owner);
  public readonly participants = computed(() => this.announcementWithRelations()?.participants);
  public readonly game = computed(() => this.announcementWithRelations()?.game);
  private readonly utils = inject(UtilsService);
  private readonly announcementStore = inject(AnnouncementStore);
  public readonly isLoading = computed(() => this.announcementStore.isLoadingDetails());
  public readonly announcementWithRelations = computed(() =>
    this.announcementStore.announcementDetails()
  );
  public readonly error = computed(() => this.announcementStore.detailsError());
  public nbDisplayedPlayers = 5;
  public constructor() {
    effect(() => {
      const id = this.announcementId();
      const isVisible = this.visible();

      if (id && isVisible) {
        this.loadAnnouncementDetails(id);
      }
    });
  }

  public onHide(): void {
    this.visibleChange.emit(false);
  }

  public onJoin(): void {
    const announcement = this.announcement();
    if (announcement) {
      this.join.emit(announcement.id);
    }
  }

  public onEdit(): void {
    const announcement = this.announcement();
    if (announcement) {
      this.edit.emit(announcement.id);
    }
  }

  public getStatusText(): string {
    const announcement = this.announcement();
    if (!announcement) return '';
    const status = announcement.status.toLowerCase();
    return this.utils.translate(`announcement.card.status.${status}`) || status;
  }

  public getStatusClass(): string {
    const announcement = this.announcement();
    if (!announcement) return '';
    const status = announcement.status;
    return `status-${status.toLowerCase()}`;
  }

  public getProgressPercentage(): number {
    const announcement = this.announcement();
    if (!announcement) return 0;
    const current = announcement.nbParticipants;
    const total = announcement.nbWantedPlayers;
    return Math.min((current / total) * 100, 100);
  }

  public getPlayersCountText(): string {
    const announcement = this.announcement();
    if (!announcement) return '';
    return this.utils.translate('announcement.card.players.count', {
      current: announcement.nbParticipants.toString(),
      total: announcement.nbWantedPlayers.toString(),
    });
  }

  public getDateTimeAttribute(): string {
    const announcement = this.announcement();
    if (!announcement) return '';
    const sessionDate = announcement.sessionDate * 1000;
    return new Date(sessionDate).toISOString();
  }

  public getOverDiplayLimitPlayersCount(): string {
    const participants = this.participants();
    if (!participants) return '0';
    return (participants.length - this.nbDisplayedPlayers).toString();
  }

  public getDurationText(): string {
    const announcement = this.announcement();
    if (!announcement?.estimatedDuration) {
      return this.utils.translate('announcement.detail.duration.notSpecified');
    }

    const hours = announcement.estimatedDuration;
    if (hours === 1) {
      return this.utils.translate('announcement.detail.duration.oneHour');
    }
    if (hours && hours < 1) {
      const minutes = Math.round(hours * 60);
      return this.utils.translate('announcement.detail.duration.minutes', {
        minutes: minutes.toString(),
      });
    }

    return this.utils.translate('announcement.detail.duration.hours', {
      hours: hours ? hours.toString() : '',
    });
  }

  public canJoin(): boolean {
    const announcement = this.announcement();
    if (!announcement) return false;
    return announcement.canJoin;
  }

  public canEdit(): boolean {
    const announcement = this.announcement();
    if (!announcement) return false;
    return announcement.canEdit;
  }

  //todo: add canLeave
  public canLeave(): boolean {
    const announcement = this.announcement();
    if (!announcement) return false;
    return true;
  }

  public getDetailAriaLabel(): string {
    const owner = this.owner();
    const game = this.game();
    if (!owner || !game) return '';
    return this.utils.translate('announcement.detail.aria.detail', {
      username: owner.displayName,
      game: game.name,
    });
  }

  public getAvatarAlt(): string {
    const owner = this.owner();
    if (!owner) return '';
    return this.utils.translate('announcement.card.aria.avatar', {
      username: owner.displayName,
    });
  }

  public getProgressAriaLabel(): string {
    return this.utils.translate('announcement.card.aria.progressBar', {
      percentage: this.getProgressPercentage().toString(),
    });
  }

  private loadAnnouncementDetails(id: string): void {
    this.announcementStore.loadAnnouncementDetails(id);
  }
  public ngOnDestroy(): void {
    this.announcementStore['announcementId'].set(null);
  }
}
