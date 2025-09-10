import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { AnnouncementStatusChangedEvent } from '../../domain/events/announcement-status-changed.event';
import { Inject, Logger } from '@nestjs/common';
import { WebPushService } from '../../../notification/infrastructure/services/web-push.service';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../ports/announcement-query.handler';
import { AnnouncementStatus } from '@shared/src';
import { AnnouncementTaskService } from '../services/announcement-task.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

@EventsHandler(AnnouncementStatusChangedEvent)
export class AnnouncementStatusChangedHandler
  implements IEventHandler<AnnouncementStatusChangedEvent>
{
  private readonly logger = new Logger(AnnouncementStatusChangedHandler.name);

  constructor(
    private readonly webPushService: WebPushService,
    private readonly eventEmitter: EventEmitter2,
    @Inject(ANNOUNCEMENT_QUERY_HANDLER)
    private readonly queryHandler: IAnnouncementQueryHandler,
    private readonly taskService: AnnouncementTaskService
  ) {}

  async handle(event: AnnouncementStatusChangedEvent): Promise<void> {
    this.logger.log(
      `Status changed from ${event.oldStatus} to ${event.newStatus} for announcement ${event.announcementId}`
    );

    if (event.newStatus === AnnouncementStatus.FULL) {
      await this.sendGroupCompleteNotification(event.announcementId);
    } else if (event.newStatus === AnnouncementStatus.CANCELLED) {
      await this.sendParticipantsCancelNotification(event.announcementId);
      await this.taskService.cancelReminder(event.announcementId);
      await this.taskService.cancelCreateDiscordChannel(event.announcementId);
      await this.taskService.cancelCleanupDiscordChannel(event.announcementId);
    }
    //Websocket
    this.eventEmitter.emit('announcement.joinable_count_changed', {
      gameId: event.announcement.gameId,
    });
  }

  private async sendGroupCompleteNotification(announcementId: string): Promise<void> {
    const fullAnnouncement = await this.queryHandler.findAnnouncementWithDetails(announcementId);

    if (fullAnnouncement) {
      const recipientIds = [
        fullAnnouncement.owner.id,
        ...fullAnnouncement.participants.map(p => p.id),
      ];

      const notification = {
        title: 'Groupe au complet !',
        body: `Le groupe "${fullAnnouncement.announcement.title}" est maintenant complet`,
        targetUrl: `/fr/games/${fullAnnouncement.game.igdbId}?announcement=${announcementId}`,
      };

      this.logger.log(
        `Sending group complete notification for announcement ${announcementId} to ${recipientIds.length} users`
      );
      await this.webPushService.sendToUsers(recipientIds, notification);
    }
  }
  private async sendParticipantsCancelNotification(announcementId: string): Promise<void> {
    const fullAnnouncement = await this.queryHandler.findAnnouncementWithDetails(announcementId);

    if (fullAnnouncement && fullAnnouncement.participants.length > 0) {
      const recipientIds = [...fullAnnouncement.participants.map(p => p.id)];

      const notification = {
        title: 'Session annulée 🥺',
        body: `"${fullAnnouncement.announcement.title}" a été annulé par ${fullAnnouncement.owner.displayName}`,
        targetUrl: '/',
      };

      this.logger.log(
        `Sending participants cancel notification for announcement ${announcementId} to ${recipientIds.length} users`
      );
      await this.webPushService.sendToUsers(recipientIds, notification);
    }
  }
}
