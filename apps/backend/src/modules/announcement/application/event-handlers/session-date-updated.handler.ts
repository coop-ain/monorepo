import { AnnouncementReminderQueueService } from '../services/announcement-reminder-queue.service';
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { SessionDateUpdatedEvent } from '../../domain/events/session-date-updated.event';
import { Logger } from '@nestjs/common';

@EventsHandler(SessionDateUpdatedEvent)
export class SessionDateUpdatedHandler implements IEventHandler<SessionDateUpdatedEvent> {
  private readonly logger = new Logger(SessionDateUpdatedHandler.name);

  constructor(private readonly reminderService: AnnouncementReminderQueueService) {}

  async handle(event: SessionDateUpdatedEvent): Promise<void> {
    this.logger.log(
      `Session date updated for announcement ${event.announcementId}: ${event.oldSessionDate} -> ${event.newSessionDate}`
    );

    await this.reminderService.rescheduleReminder(event.announcementId, event.newSessionDate);

    this.logger.log(`Reminder rescheduled for announcement ${event.announcementId}`);
  }
}
