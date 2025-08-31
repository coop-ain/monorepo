import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { AnnouncementCreatedEvent } from '../../domain/events/announcement-created.event';
import { Logger } from '@nestjs/common';
import { AnnouncementReminderQueueService } from '../services/announcement-reminder-queue.service';

@EventsHandler(AnnouncementCreatedEvent)
export class AnnouncementCreatedHandler implements IEventHandler<AnnouncementCreatedEvent> {
  private readonly logger = new Logger(AnnouncementCreatedHandler.name);

  constructor(private readonly reminderService: AnnouncementReminderQueueService) {}

  async handle(event: AnnouncementCreatedEvent): Promise<void> {
    this.logger.log(
      `Scheduling reminder for announcement ${event.announcementId} at session date ${event.sessionDate}`
    );

    await this.reminderService.scheduleReminder(event.announcementId, event.sessionDate);
  }
}
