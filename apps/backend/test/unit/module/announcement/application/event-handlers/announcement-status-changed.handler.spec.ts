import { EventEmitter2 } from '@nestjs/event-emitter';
import { Test, TestingModule } from '@nestjs/testing';
import { AnnouncementStatusChangedEvent } from '../../../../../../src/modules/announcement/domain/events/announcement-status-changed.event';
import { AnnouncementStatus } from '../../../../../../../../shared/src';
import { WebPushService } from '../../../../../../src/modules/notification/infrastructure/services/web-push.service';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../../../../../../src/modules/announcement/application/ports/announcement-query.handler';
import { AnnouncementStatusChangedHandler } from '../../../../../../src/modules/announcement/application/event-handlers/announcement-status-changed.handler';
import { AnnouncementTaskService } from '../../../../../../src/modules/announcement/application/services/announcement-task.service';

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

describe('AnnouncementStatusChangedHandler', () => {
  let handler: AnnouncementStatusChangedHandler;
  let mockWebPushService: jest.Mocked<WebPushService>;
  let mockQueryHandler: Partial<jest.Mocked<IAnnouncementQueryHandler>>;
  let mockReminderService: jest.Mocked<AnnouncementTaskService>;

  beforeEach(async () => {
    const mockQueryHandlerValue: Partial<jest.Mocked<IAnnouncementQueryHandler>> = {
      findAnnouncementWithDetails: jest.fn(),
    };

    const mockReminderServiceValue: jest.Mocked<AnnouncementTaskService> = {
      scheduleReminder: jest.fn(),
      cancelReminder: jest.fn(),
      cancelCreateDiscordChannel: jest.fn(),
      cancelCleanupDiscordChannel: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnnouncementStatusChangedHandler,
        {
          provide: ANNOUNCEMENT_QUERY_HANDLER,
          useValue: mockQueryHandlerValue,
        },
        {
          provide: AnnouncementTaskService,
          useValue: mockReminderServiceValue,
        },
        WebPushService,
        { provide: EventEmitter2, useValue: { emit: jest.fn() } },
      ],
    }).compile();

    handler = module.get(AnnouncementStatusChangedHandler);
    mockWebPushService = module.get(WebPushService);
    mockQueryHandler = module.get(ANNOUNCEMENT_QUERY_HANDLER);
    mockReminderService = module.get(AnnouncementTaskService);
  });

  it('should send group complete notification when status becomes FULL', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      owner: { id: 'owner1' },
      participants: [{ id: 'p1' }, { id: 'p2' }],
      announcement: { title: 'Full Session' },
      game: { igdbId: 1234 },
    } as any);

    const event = new AnnouncementStatusChangedEvent(
      'a1',
      AnnouncementStatus.OPEN,
      AnnouncementStatus.FULL,
      {} as any
    );

    await handler.handle(event);

    expect(mockQueryHandler.findAnnouncementWithDetails).toHaveBeenCalledWith('a1');
    expect(mockWebPushService.sendToUsers).toHaveBeenCalledWith(
      ['owner1', 'p1', 'p2'],
      expect.objectContaining({
        title: 'Groupe au complet !',
        body: expect.stringContaining('Full Session'),
      })
    );
  });

  it('should do nothing if FULL but announcement not found', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(null);

    const event = new AnnouncementStatusChangedEvent(
      'a2',
      AnnouncementStatus.OPEN,
      AnnouncementStatus.FULL,
      {} as any
    );

    await handler.handle(event);

    expect(mockWebPushService.sendToUsers).not.toHaveBeenCalled();
  });

  it('should send cancel notification and cancel reminder when status becomes CANCELLED', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      owner: { displayName: 'Alice' },
      participants: [{ id: 'p1' }, { id: 'p2' }],
      announcement: { title: 'Cancelled Session' },
    } as any);

    const event = new AnnouncementStatusChangedEvent(
      'a3',
      AnnouncementStatus.OPEN,
      AnnouncementStatus.CANCELLED,
      {} as any
    );

    await handler.handle(event);

    expect(mockQueryHandler.findAnnouncementWithDetails).toHaveBeenCalledWith('a3');
    expect(mockWebPushService.sendToUsers).toHaveBeenCalledWith(
      ['p1', 'p2'],
      expect.objectContaining({
        title: 'Session annulée 🥺',
        body: expect.stringContaining('Alice'),
      })
    );
    expect(mockReminderService.cancelReminder).toHaveBeenCalledWith('a3');
  });

  it('should not send cancel notification if no participants', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      owner: { displayName: 'Alice' },
      participants: [],
      announcement: { title: 'Cancelled Session' },
    } as any);

    const event = new AnnouncementStatusChangedEvent(
      'a4',
      AnnouncementStatus.OPEN,
      AnnouncementStatus.CANCELLED,
      {} as any
    );

    await handler.handle(event);

    expect(mockWebPushService.sendToUsers).not.toHaveBeenCalled();
    expect(mockReminderService.cancelReminder).toHaveBeenCalledWith('a4');
  });

  it('should do nothing for other statuses', async () => {
    const event = new AnnouncementStatusChangedEvent(
      'a5',
      AnnouncementStatus.OPEN,
      AnnouncementStatus.OPEN,
      {} as any
    );

    await handler.handle(event);

    expect(mockQueryHandler.findAnnouncementWithDetails).not.toHaveBeenCalled();
    expect(mockWebPushService.sendToUsers).not.toHaveBeenCalled();
    expect(mockReminderService.cancelReminder).not.toHaveBeenCalled();
  });

  it('should propagate errors from query handler', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockRejectedValue(new Error('Query failed'));

    const event = new AnnouncementStatusChangedEvent(
      'a6',
      AnnouncementStatus.OPEN,
      AnnouncementStatus.FULL,
      {} as any
    );

    await expect(handler.handle(event)).rejects.toThrow('Query failed');
  });

  it('should propagate errors from webPushService', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      owner: { id: 'owner1' },
      participants: [],
      announcement: { title: 'Full Session' },
      game: { igdbId: 1234 },
    } as any);
    mockWebPushService.sendToUsers.mockRejectedValue(new Error('Push failed'));

    const event = new AnnouncementStatusChangedEvent(
      'a7',
      AnnouncementStatus.OPEN,
      AnnouncementStatus.FULL,
      {} as any
    );

    await expect(handler.handle(event)).rejects.toThrow('Push failed');
  });

  it('should propagate errors from reminderService', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      owner: { displayName: 'Alice' },
      participants: [{ id: 'p1' }],
      announcement: { title: 'Cancelled Session' },
    } as any);
    mockReminderService.cancelReminder.mockRejectedValue(new Error('Cancel reminder failed'));

    const event = new AnnouncementStatusChangedEvent(
      'a8',
      AnnouncementStatus.OPEN,
      AnnouncementStatus.CANCELLED,
      {} as any
    );

    await expect(handler.handle(event)).rejects.toThrow('Cancel reminder failed');
  });
  it('should call sendGroupCompleteNotification when status becomes FULL', async () => {
    const spy = jest
      .spyOn<any, any>(handler as any, 'sendGroupCompleteNotification')
      .mockResolvedValue(undefined);

    const event = new AnnouncementStatusChangedEvent(
      'a1',
      AnnouncementStatus.OPEN,
      AnnouncementStatus.FULL,
      {} as any
    );

    await handler.handle(event);

    expect(spy).toHaveBeenCalledWith('a1');
  });
  it('should call sendParticipantsCancelNotification and cancelReminder when status becomes CANCELLED', async () => {
    const spy = jest
      .spyOn<any, any>(handler as any, 'sendParticipantsCancelNotification')
      .mockResolvedValue(undefined);

    const event = new AnnouncementStatusChangedEvent(
      'a2',
      AnnouncementStatus.OPEN,
      AnnouncementStatus.CANCELLED,
      {} as any
    );

    await handler.handle(event);

    expect(spy).toHaveBeenCalledWith('a2');
    expect(mockReminderService.cancelReminder).toHaveBeenCalledWith('a2');
  });
});
