jest.mock(
  '../../../../../../src/modules/notification/infrastructure/services/web-push.service',
  () => {
    return {
      WebPushService: jest.fn().mockImplementation(() => ({
        sendToUsers: jest.fn().mockResolvedValue(undefined),
      })),
    };
  }
);

import { Test, TestingModule } from '@nestjs/testing';
import { SessionDateUpdatedHandler } from '../../../../../../src/modules/announcement/application/event-handlers/session-date-updated.handler';
import { SessionDateUpdatedEvent } from '../../../../../../src/modules/announcement/domain/events/session-date-updated.event';
import { AnnouncementReminderQueueService } from '../../../../../../src/modules/announcement/application/services/announcement-reminder-queue.service';
import { WebPushService } from '../../../../../../src/modules/notification/infrastructure/services/web-push.service';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../../../../../../src/modules/announcement/application/ports/announcement-query.handler';

describe('SessionDateUpdatedHandler', () => {
  let handler: SessionDateUpdatedHandler;
  let mockReminderService: jest.Mocked<AnnouncementReminderQueueService>;
  let mockWebPushService: jest.Mocked<WebPushService>;
  let mockQueryHandler: jest.Mocked<IAnnouncementQueryHandler>;

  beforeEach(async () => {
    const mockReminderServiceValue: jest.Mocked<AnnouncementReminderQueueService> = {
      rescheduleReminder: jest.fn(),
      scheduleReminder: jest.fn(),
      cancelReminder: jest.fn(),
    } as any;

    const mockQueryHandlerValue: jest.Mocked<IAnnouncementQueryHandler> = {
      findAnnouncementWithDetails: jest.fn(),
      findGameAnnouncements: jest.fn(),
      findUserJoinedAnnouncements: jest.fn(),
      findUserPostedAnnouncements: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SessionDateUpdatedHandler,
        { provide: AnnouncementReminderQueueService, useValue: mockReminderServiceValue },
        { provide: ANNOUNCEMENT_QUERY_HANDLER, useValue: mockQueryHandlerValue },
        WebPushService,
      ],
    }).compile();

    handler = module.get(SessionDateUpdatedHandler);
    mockReminderService = module.get(AnnouncementReminderQueueService);
    mockWebPushService = module.get(WebPushService);
    mockQueryHandler = module.get(ANNOUNCEMENT_QUERY_HANDLER);
  });

  it('should reschedule reminder and notify participants', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      participants: [{ id: 'p1' }, { id: 'p2' }],
      announcement: { title: 'Session X' },
      game: { igdbId: 1234 },
    } as any);

    const event = new SessionDateUpdatedEvent('a1', 1234567890, 1234567999);

    await handler.handle(event);

    expect(mockReminderService.rescheduleReminder).toHaveBeenCalledWith('a1', 1234567999);
    expect(mockQueryHandler.findAnnouncementWithDetails).toHaveBeenCalledWith('a1');
    expect(mockWebPushService.sendToUsers).toHaveBeenCalledWith(
      ['p1', 'p2'],
      expect.objectContaining({
        title: 'Session reprogrammée',
        body: expect.stringContaining('Session X'),
      })
    );
  });

  it('should not notify if announcement has no participants', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      participants: [],
      announcement: { title: 'Empty Session' },
    } as any);

    const event = new SessionDateUpdatedEvent('a2', 123, 456);

    await handler.handle(event);

    expect(mockReminderService.rescheduleReminder).toHaveBeenCalledWith('a2', 456);
    expect(mockWebPushService.sendToUsers).not.toHaveBeenCalled();
  });

  it('should not notify if announcement not found', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(null);

    const event = new SessionDateUpdatedEvent('a3', 123, 456);

    await handler.handle(event);

    expect(mockReminderService.rescheduleReminder).toHaveBeenCalledWith('a3', 456);
    expect(mockWebPushService.sendToUsers).not.toHaveBeenCalled();
  });

  it('should propagate errors from reminderService', async () => {
    mockReminderService.rescheduleReminder.mockRejectedValue(new Error('Reminder failed'));

    const event = new SessionDateUpdatedEvent('a4', 123, 456);

    await expect(handler.handle(event)).rejects.toThrow('Reminder failed');
  });

  it('should propagate errors from queryHandler', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockRejectedValue(new Error('Query failed'));

    const event = new SessionDateUpdatedEvent('a5', 123, 456);

    await expect(handler.handle(event)).rejects.toThrow('Query failed');
  });

  it('should propagate errors from webPushService', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      participants: [{ id: 'p1' }],
      announcement: { title: 'Session X' },
      game: { igdbId: 1234 },
    } as any);
    mockWebPushService.sendToUsers.mockRejectedValue(new Error('Push failed'));

    const event = new SessionDateUpdatedEvent('a6', 123, 456);

    await expect(handler.handle(event)).rejects.toThrow('Push failed');
  });
});
