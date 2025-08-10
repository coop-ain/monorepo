import { Component, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IAnnouncementLight } from '@shared/src/lib/interfaces/announcement/announcement-light.interface';
import { Tag } from '../tag/tag';
import { AnnouncementTag } from '@shared/src';
import { TooltipModule } from 'primeng/tooltip';
import { getTagI18nKey } from '../../constants/tag.config';
import { UtilsService } from '../../../../core/services/utils.service';
import { AnnouncementDetail } from '../announcement-detail/announcement-detail';
import { DateFormatPipe } from '../../../../core/pipes/date-format.pipe';

@Component({
  selector: 'app-announcement-card',
  imports: [CommonModule, Tag, TooltipModule, AnnouncementDetail, DateFormatPipe],
  templateUrl: './announcement-card.html',
  styleUrl: './announcement-card.scss',
})
export class AnnouncementCard {
  public announcement = input.required<IAnnouncementLight>();
  public join = output<string>();
  public edit = output<string>();
  public viewProfile = output<string>();

  private readonly utils = inject(UtilsService);

  // État pour la dialog de détail
  public showDetail = signal(false);

  public getStatusClass(): string {
    const status = this.announcement().status;
    return `status-${status.toLowerCase()}`;
  }

  public getStatusText(): string {
    const status = this.announcement().status.toLowerCase();
    return this.utils.translate(`announcement.card.status.${status}`) || status;
  }

  public getProgressPercentage(): number {
    const current = this.announcement().nbParticipants;
    const total = this.announcement().nbWantedPlayers;
    return Math.min((current / total) * 100, 100);
  }

  public getMaxVisibleTags(): number {
    const totalTags = this.announcement().tags.length;
    const isMobile = window.innerWidth < 640;

    if (isMobile) {
      return totalTags >= 4 ? 3 : totalTags;
    } else {
      return totalTags >= 7 ? 6 : totalTags;
    }
  }

  public getOverflowCount(): number {
    const totalTags = this.announcement().tags.length;
    const maxVisible = this.getMaxVisibleTags();
    return Math.max(0, totalTags - maxVisible);
  }

  public getHiddenTagsTooltip(): string {
    const totalTags = this.announcement().tags.length;
    const maxVisible = this.getMaxVisibleTags();

    if (totalTags <= maxVisible) {
      return '';
    }

    const hiddenTags = this.announcement().tags.slice(maxVisible);
    const tagNames = hiddenTags
      .map(tag => this.getTagDisplayName(tag))
      .filter(name => name)
      .join(', ');

    return this.utils.translate('announcement.card.tags.hidden', { tags: tagNames });
  }

  public getPlayersCountText(): string {
    return this.utils.translate('announcement.card.players.count', {
      current: this.announcement().nbParticipants.toString(),
      total: this.announcement().nbWantedPlayers.toString(),
    });
  }

  public getOverflowText(): string {
    return this.utils.translate('announcement.card.tags.overflow', {
      count: this.getOverflowCount().toString(),
    });
  }

  public getClickOnCardTooltip(): string {
    return this.utils.translate('announcement.card.clickTooltip', {
      username: this.announcement().owner.displayName,
      game: this.announcement().gameName,
    });
  }

  public getCardAriaLabel(): string {
    return this.utils.translate('announcement.card.aria.card', {
      username: this.announcement().owner.displayName,
      game: this.announcement().gameName,
    });
  }

  public getAvatarAlt(): string {
    return this.utils.translate('announcement.card.aria.avatar', {
      username: this.announcement().owner.displayName,
    });
  }

  public getStatusAriaLabel(): string {
    return this.utils.translate('announcement.card.aria.status', {
      status: this.getStatusText(),
    });
  }

  public getPlayersAriaLabel(): string {
    return this.utils.translate('announcement.card.aria.playerCount', {
      current: this.announcement().nbParticipants.toString(),
      total: this.announcement().nbWantedPlayers.toString(),
    });
  }

  public getProgressAriaLabel(): string {
    return this.utils.translate('announcement.card.aria.progressBar', {
      percentage: this.getProgressPercentage().toString(),
    });
  }

  public getHiddenTagsAriaLabel(): string {
    const hiddenTags = this.announcement().tags.slice(this.getMaxVisibleTags());
    const tagNames = hiddenTags.map(tag => this.getTagDisplayName(tag)).join(', ');

    return this.utils.translate('announcement.card.aria.hiddenTags', {
      count: this.getOverflowCount().toString(),
      tags: tagNames,
    });
  }

  public getVisibleTagsText(): string {
    const visibleTags = this.announcement().tags.slice(0, this.getMaxVisibleTags());
    return visibleTags.map(tag => this.getTagDisplayName(tag)).join(', ');
  }

  public getDateTimeAttribute(): string {
    const sessionDate = this.announcement().sessionDate * 1000;
    return new Date(sessionDate).toISOString();
  }

  private getTagDisplayName(tag: AnnouncementTag): string {
    const i18nKey = getTagI18nKey(tag);
    if (!i18nKey) {
      return tag;
    }

    return this.utils.translate(i18nKey) || tag;
  }

  // Méthodes pour gérer le détail
  public openDetail(): void {
    this.showDetail.set(true);
  }

  public onDetailVisibleChange(visible: boolean): void {
    this.showDetail.set(visible);
  }

  public onDetailJoin(announcementId: string): void {
    this.join.emit(announcementId);
  }

  public onDetailEdit(announcementId: string): void {
    this.edit.emit(announcementId);
  }

  public onDetailViewProfile(userId: string): void {
    this.viewProfile.emit(userId);
  }
}
