import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { AnnouncementCreatedEvent } from '../../domain/events/announcement-created.event';
import { Logger } from '@nestjs/common';
import { AnnouncementTaskService } from '../services/announcement-task.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

@EventsHandler(AnnouncementCreatedEvent)
export class AnnouncementCreatedHandler implements IEventHandler<AnnouncementCreatedEvent> {
  private readonly logger = new Logger(AnnouncementCreatedHandler.name);

  constructor(
    private readonly taskService: AnnouncementTaskService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async handle(event: AnnouncementCreatedEvent): Promise<void> {
    this.logger.log(
      `Scheduling reminder for announcement ${event.announcement.id} at session date ${event.announcement.sessionDate}`
    );

    await this.taskService.scheduleReminder(event.announcement.id, event.announcement.sessionDate);
    await this.taskService.scheduleCreateDiscordChannel(
      event.announcement.id,
      event.announcement.sessionDate
    );
    await this.taskService.scheduleCleanupDiscordChannel(
      event.announcement.id,
      event.announcement.sessionDate
    );
    //Websocket
    this.eventEmitter.emit('announcement.joinable_count_changed', {
      gameId: event.announcement.gameId,
    });
  }
}
