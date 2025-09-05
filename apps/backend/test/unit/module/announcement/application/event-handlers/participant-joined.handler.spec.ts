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
import { ParticipantJoinedHandler } from '../../../../../../src/modules/announcement/application/event-handlers/participant-joined.handler';
import { ParticipantJoinedEvent } from '../../../../../../src/modules/announcement/domain/events/participant-joined.event';
import { WebPushService } from '../../../../../../src/modules/notification/infrastructure/services/web-push.service';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../../../../../../src/modules/announcement/application/ports/announcement-query.handler';

describe('ParticipantJoinedHandler', () => {
  let handler: ParticipantJoinedHandler;
  let mockWebPushService: jest.Mocked<WebPushService>;
  let mockQueryHandler: jest.Mocked<IAnnouncementQueryHandler>;

  beforeEach(async () => {
    const mockQueryHandlerValue: jest.Mocked<IAnnouncementQueryHandler> = {
      findAnnouncementWithDetails: jest.fn(),
      findGameAnnouncements: jest.fn(),
      findUserJoinedAnnouncements: jest.fn(),
      findUserPostedAnnouncements: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ParticipantJoinedHandler,
        {
          provide: ANNOUNCEMENT_QUERY_HANDLER,
          useValue: mockQueryHandlerValue,
        },
        WebPushService,
      ],
    }).compile();

    handler = module.get(ParticipantJoinedHandler);
    mockWebPushService = module.get(WebPushService);
    mockQueryHandler = module.get(ANNOUNCEMENT_QUERY_HANDLER);
  });

  it('should notify owner and other participants except the new one', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      owner: { id: 'owner1', displayName: 'Owner' },
      participants: [
        { id: 'p1', displayName: 'Alice' },
        { id: 'p2', displayName: 'Bob' },
      ],
      announcement: { title: 'Cool Game' },
      game: { igdbId: 1234 },
    } as any);

    const event = new ParticipantJoinedEvent('a1', 'p2', {} as any);

    await handler.handle(event);

    expect(mockQueryHandler.findAnnouncementWithDetails).toHaveBeenCalledWith('a1');
    expect(mockWebPushService.sendToUsers).toHaveBeenCalledWith(
      ['owner1', 'p1'],
      expect.objectContaining({
        title: 'Nouveau coéquipier !',
        body: 'Bob a rejoint "Cool Game"',
      })
    );
  });

  it('should do nothing if announcement not found', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(null);

    const event = new ParticipantJoinedEvent('a2', 'pX', {} as any);

    await handler.handle(event);

    expect(mockWebPushService.sendToUsers).not.toHaveBeenCalled();
  });

  it('should still work if new participant is missing from participants list', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      owner: { id: 'owner1', displayName: 'Owner' },
      participants: [{ id: 'p1', displayName: 'Alice' }],
      announcement: { title: 'Cool Game' },
      game: { igdbId: 1234 },
    } as any);

    const event = new ParticipantJoinedEvent('a3', 'p999', {} as any);

    await handler.handle(event);

    expect(mockWebPushService.sendToUsers).toHaveBeenCalledWith(
      ['owner1', 'p1'],
      expect.objectContaining({
        body: 'undefined a rejoint "Cool Game"',
      })
    );
  });

  it('should propagate errors from queryHandler', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockRejectedValue(new Error('Query failed'));

    const event = new ParticipantJoinedEvent('a4', 'p1', {} as any);

    await expect(handler.handle(event)).rejects.toThrow('Query failed');
  });

  it('should propagate errors from webPushService', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      owner: { id: 'owner1', displayName: 'Owner' },
      participants: [{ id: 'p1', displayName: 'Alice' }],
      announcement: { title: 'Cool Game' },
      game: { igdbId: 1234 },
    } as any);
    mockWebPushService.sendToUsers.mockRejectedValue(new Error('Push failed'));

    const event = new ParticipantJoinedEvent('a5', 'p1', {} as any);

    await expect(handler.handle(event)).rejects.toThrow('Push failed');
  });
});
