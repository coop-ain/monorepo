import { AnnouncementCreatedHandler } from '../../../../../../src/modules/announcement/application/event-handlers/announcement-created.handler';
import { AnnouncementReminderQueueService } from '../../../../../../src/modules/announcement/application/services/announcement-reminder-queue.service';
import { AnnouncementCreatedEvent } from '../../../../../../src/modules/announcement/domain/events/announcement-created.event';

describe('AnnouncementCreatedHandler', () => {
  let handler: AnnouncementCreatedHandler;
  let reminderService: jest.Mocked<AnnouncementReminderQueueService>;

  beforeEach(() => {
    reminderService = {
      scheduleReminder: jest.fn(),
    } as any;

    handler = new AnnouncementCreatedHandler(reminderService);
  });

  it('should call reminderService with correct arguments', async () => {
    const event = new AnnouncementCreatedEvent('123', 1735791000);

    await handler.handle(event);

    expect(reminderService.scheduleReminder).toHaveBeenCalledWith('123', 1735791000);
  });

  it('should propagate error if reminderService fails', async () => {
    const event = new AnnouncementCreatedEvent('999', 1735791001);
    reminderService.scheduleReminder.mockRejectedValue(new Error('fail'));

    await expect(handler.handle(event)).rejects.toThrow('fail');
  });
});
