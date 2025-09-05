import { AnnouncementReminderQueueService } from '../services/announcement-reminder-queue.service';
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { SessionDateUpdatedEvent } from '../../domain/events/session-date-updated.event';
import { Inject, Logger } from '@nestjs/common';
import { WebPushService } from '../../../notification/infrastructure/services/web-push.service';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../ports/announcement-query.handler';

@EventsHandler(SessionDateUpdatedEvent)
export class SessionDateUpdatedHandler implements IEventHandler<SessionDateUpdatedEvent> {
  private readonly logger = new Logger(SessionDateUpdatedHandler.name);

  constructor(
    private readonly reminderService: AnnouncementReminderQueueService,
    private readonly webPushService: WebPushService,
    @Inject(ANNOUNCEMENT_QUERY_HANDLER)
    private readonly queryHandler: IAnnouncementQueryHandler
  ) {}

  async handle(event: SessionDateUpdatedEvent): Promise<void> {
    this.logger.log(
      `Session date updated for announcement ${event.announcementId}: ${event.oldSessionDate} -> ${event.newSessionDate}`
    );

    await this.reminderService.rescheduleReminder(event.announcementId, event.newSessionDate);
    await this.notifyParticipantsOfDateChange(event);

    this.logger.log(`Reminder rescheduled for announcement ${event.announcementId}`);
  }
  private async notifyParticipantsOfDateChange(event: SessionDateUpdatedEvent): Promise<void> {
    const announcement = await this.queryHandler.findAnnouncementWithDetails(event.announcementId);

    if (!announcement || announcement.participants.length === 0) {
      return;
    }

    const recipientIds = announcement.participants.map(p => p.id);

    const notification = {
      title: 'Session reprogrammée',
      body: `"${announcement.announcement.title}" a été reprogrammée - vérifiez la nouvelle date`,
      targetUrl: `/fr/games/${announcement.game.igdbId}?announcement=${announcement.announcement.id}`,
    };

    this.logger.log(
      `Notifying ${recipientIds.length} participants of date change for announcement ${event.announcementId}`
    );
    await this.webPushService.sendToUsers(recipientIds, notification);
  }
}
