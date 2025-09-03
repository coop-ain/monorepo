import { AnnouncementCreatedHandler } from '../../../../../../src/modules/announcement/application/event-handlers/announcement-created.handler';
import { AnnouncementTaskService } from '../../../../../../src/modules/announcement/application/services/announcement-task.service';
import { AnnouncementCreatedEvent } from '../../../../../../src/modules/announcement/domain/events/announcement-created.event';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Announcement } from '../../../../../../src/modules/announcement/domain/entities/announcement.entity';

describe('AnnouncementCreatedHandler', () => {
  let handler: AnnouncementCreatedHandler;
  let taskService: jest.Mocked<AnnouncementTaskService>;
  let mockEventEmitter: Partial<EventEmitter2>;

  beforeEach(() => {
    taskService = {
      scheduleReminder: jest.fn(),
      scheduleCreateDiscordChannel: jest.fn(),
      scheduleCleanupDiscordChannel: jest.fn(),
    } as any;

    mockEventEmitter = {
      emit: jest.fn(),
    };

    handler = new AnnouncementCreatedHandler(taskService, mockEventEmitter as EventEmitter2);
  });

  it('should call taskService with correct arguments', async () => {
    const announcement = {
      id: '123',
      sessionDate: 1735791000,
    } as Announcement;
    const event = new AnnouncementCreatedEvent(announcement);

    await handler.handle(event);

    expect(taskService.scheduleReminder).toHaveBeenCalledWith('123', 1735791000);
  });

  it('should propagate error if taskService fails', async () => {
    const announcement = {
      id: '999',
      sessionDate: 1735791001,
    } as Announcement;
    const event = new AnnouncementCreatedEvent(announcement);
    taskService.scheduleReminder.mockRejectedValue(new Error('fail'));

    await expect(handler.handle(event)).rejects.toThrow('fail');
  });
});
