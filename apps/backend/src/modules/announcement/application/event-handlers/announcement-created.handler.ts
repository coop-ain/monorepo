import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { AnnouncementCreatedEvent } from '../../domain/events/announcement-created.event';
import { Logger } from '@nestjs/common';
import { AnnouncementReminderQueueService } from '../services/announcement-reminder-queue.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

@EventsHandler(AnnouncementCreatedEvent)
export class AnnouncementCreatedHandler implements IEventHandler<AnnouncementCreatedEvent> {
  private readonly logger = new Logger(AnnouncementCreatedHandler.name);

  constructor(
    private readonly reminderService: AnnouncementReminderQueueService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async handle(event: AnnouncementCreatedEvent): Promise<void> {
    this.logger.log(
      `Scheduling reminder for announcement ${event.announcement.id} at session date ${event.announcement.sessionDate}`
    );

    await this.reminderService.scheduleReminder(
      event.announcement.id,
      event.announcement.sessionDate
    );
    //Websocket
    this.eventEmitter.emit('announcement.joinable_count_changed', {
      gameId: event.announcement.gameId,
    });
  }
}
