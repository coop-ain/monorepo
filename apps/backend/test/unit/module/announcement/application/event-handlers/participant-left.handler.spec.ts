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
import { WebPushService } from '../../../../../../src/modules/notification/infrastructure/services/web-push.service';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../../../../../../src/modules/announcement/application/ports/announcement-query.handler';
import { ParticipantLeftHandler } from '../../../../../../src/modules/announcement/application/event-handlers/participant-left.handler';
import { ParticipantLeftEvent } from '../../../../../../src/modules/announcement/domain/events/participant-left.event';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../../../../../../src/modules/user/domain/ports/user.repository.interface';

describe('ParticipantLeftHandler', () => {
  let handler: ParticipantLeftHandler;
  let mockWebPushService: jest.Mocked<WebPushService>;
  let mockQueryHandler: jest.Mocked<IAnnouncementQueryHandler>;
  let mockUserRepository: jest.Mocked<IUserRepository>;

  beforeEach(async () => {
    const mockQueryHandlerValue: jest.Mocked<IAnnouncementQueryHandler> = {
      findAnnouncementWithDetails: jest.fn(),
      findGameAnnouncements: jest.fn(),
      findUserJoinedAnnouncements: jest.fn(),
      findUserPostedAnnouncements: jest.fn(),
    };

    const mockUserRepoValue: jest.Mocked<IUserRepository> = {
      findById: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ParticipantLeftHandler,
        { provide: ANNOUNCEMENT_QUERY_HANDLER, useValue: mockQueryHandlerValue },
        { provide: USER_REPOSITORY, useValue: mockUserRepoValue },
        WebPushService,
      ],
    }).compile();

    handler = module.get(ParticipantLeftHandler);
    mockWebPushService = module.get(WebPushService);
    mockQueryHandler = module.get(ANNOUNCEMENT_QUERY_HANDLER);
    mockUserRepository = module.get(USER_REPOSITORY);
  });

  it('should send leave notification when participant leaves', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      owner: { id: 'owner1' },
      participants: [{ id: 'p1' }, { id: 'p2' }],
      announcement: { title: 'My Session' },
      game: { igdbId: 1234 },
    } as any);
    mockUserRepository.findById.mockResolvedValue({ id: 'p2', displayName: 'Bob' } as any);

    const event = new ParticipantLeftEvent('a1', 'p2', {} as any);

    await handler.handle(event);

    expect(mockQueryHandler.findAnnouncementWithDetails).toHaveBeenCalledWith('a1');
    expect(mockUserRepository.findById).toHaveBeenCalledWith('p2');
    expect(mockWebPushService.sendToUsers).toHaveBeenCalledWith(
      ['owner1', 'p1', 'p2'],
      expect.objectContaining({
        title: "Un coéquipier s'en est allé",
        body: expect.stringContaining('Bob'),
      })
    );
  });

  it('should do nothing if announcement not found', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(null);
    mockUserRepository.findById.mockResolvedValue({ id: 'p2', displayName: 'Bob' } as any);

    const event = new ParticipantLeftEvent('a2', 'p2', {} as any);

    await handler.handle(event);

    expect(mockWebPushService.sendToUsers).not.toHaveBeenCalled();
  });

  it('should do nothing if user not found', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      owner: { id: 'owner1' },
      participants: [{ id: 'p1' }],
      announcement: { title: 'My Session' },
    } as any);
    mockUserRepository.findById.mockResolvedValue(null);

    const event = new ParticipantLeftEvent('a3', 'p2', {} as any);

    await handler.handle(event);

    expect(mockWebPushService.sendToUsers).not.toHaveBeenCalled();
  });

  it('should propagate errors from queryHandler', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockRejectedValue(new Error('Query failed'));
    mockUserRepository.findById.mockResolvedValue({ id: 'p2', displayName: 'Bob' } as any);

    const event = new ParticipantLeftEvent('a4', 'p2', {} as any);

    await expect(handler.handle(event)).rejects.toThrow('Query failed');
  });

  it('should propagate errors from userRepository', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      owner: { id: 'owner1' },
      participants: [],
      announcement: { title: 'My Session' },
    } as any);
    mockUserRepository.findById.mockRejectedValue(new Error('DB failed'));

    const event = new ParticipantLeftEvent('a5', 'p2', {} as any);

    await expect(handler.handle(event)).rejects.toThrow('DB failed');
  });

  it('should propagate errors from webPushService', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      owner: { id: 'owner1' },
      participants: [],
      announcement: { title: 'My Session' },
      game: { igdbId: 1234 },
    } as any);
    mockUserRepository.findById.mockResolvedValue({ id: 'p2', displayName: 'Bob' } as any);
    mockWebPushService.sendToUsers.mockRejectedValue(new Error('Push failed'));

    const event = new ParticipantLeftEvent('a6', 'p2', {} as any);

    await expect(handler.handle(event)).rejects.toThrow('Push failed');
  });
});
