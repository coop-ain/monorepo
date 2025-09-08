import {
  ANNOUNCEMENT_REPOSITORY,
  IAnnouncementRepository,
} from '../../../../../../src/modules/announcement/domain/ports/announcement.repository.interface';
import { WebPushService } from '../../../../../../src/modules/notification/infrastructure/services/web-push.service';
import { AnnouncementTaskProcessor } from '../../../../../../src/modules/announcement/application/scheduled-tasks/announcement-task-processor';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../../../../../../src/modules/announcement/application/ports/announcement-query.handler';
import { Test, TestingModule } from '@nestjs/testing';
import { DiscordBotService } from '../../../../../../src/modules/announcement/infrastructure/external/discord/discord-bot.service';

jest.mock(
  '../../../../../../src/modules/notification/infrastructure/services/web-push.service',
  () => ({
    WebPushService: jest.fn().mockImplementation(() => ({
      sendToUsers: jest.fn().mockResolvedValue(undefined),
    })),
  })
);

describe('AnnouncementTaskProcessor', () => {
  let task: AnnouncementTaskProcessor;
  let mockWebPushService: jest.Mocked<WebPushService>;
  let mockDiscordBotService: Partial<DiscordBotService>;
  let mockQueryHandler: Partial<jest.Mocked<IAnnouncementQueryHandler>>;
  let mockAnnouncementRepository: Partial<IAnnouncementRepository>;

  const now = Math.floor(Date.now() / 1000);

  beforeEach(async () => {
    const mockQueryHandlerValue: Partial<jest.Mocked<IAnnouncementQueryHandler>> = {
      findAnnouncementWithDetails: jest.fn(),
      findAnnouncementForDiscordChannel: jest.fn(),
    };

    mockAnnouncementRepository = {
      updateDiscordChannelId: jest.fn(),
    };
    mockDiscordBotService = {
      createChannelName: jest.fn(),
      createVoiceChannelWithParticipants: jest.fn(),
      deleteVoiceChannel: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnnouncementTaskProcessor,
        { provide: ANNOUNCEMENT_QUERY_HANDLER, useValue: mockQueryHandlerValue },
        WebPushService,
        { provide: DiscordBotService, useValue: mockDiscordBotService },
        {
          provide: ANNOUNCEMENT_REPOSITORY,
          useValue: mockAnnouncementRepository,
        },
      ],
    }).compile();

    task = module.get(AnnouncementTaskProcessor);
    mockWebPushService = module.get(WebPushService);
    mockDiscordBotService = module.get(DiscordBotService) as jest.Mocked<DiscordBotService>;
    mockQueryHandler = module.get(ANNOUNCEMENT_QUERY_HANDLER);
  });

  it('should do nothing if announcement not found', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(null);

    await task.sendReminder({ data: { announcementId: 'a1' } } as any);

    expect(mockWebPushService.sendToUsers).not.toHaveBeenCalled();
  });

  it('should do nothing if no participants', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      owner: { id: 'owner1' },
      participants: [],
      announcement: { title: 'Test Session', sessionDate: now + 7200 },
    } as any);

    await task.sendReminder({ data: { announcementId: 'a2' } } as any);

    expect(mockWebPushService.sendToUsers).not.toHaveBeenCalled();
  });

  it('should do nothing if session already passed', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      owner: { id: 'owner1' },
      participants: [{ id: 'p1' }],
      announcement: { title: 'Past Session', sessionDate: now - 60 },
    } as any);

    await task.sendReminder({ data: { announcementId: 'a3' } } as any);

    expect(mockWebPushService.sendToUsers).not.toHaveBeenCalled();
  });

  it('should send reminder with minutes if session < 1h', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      owner: { id: 'owner1' },
      participants: [{ id: 'p1' }, { id: 'p2' }],
      announcement: { title: 'Soon Session', sessionDate: now + 1800 }, // 30 min
    } as any);

    await task.sendReminder({ data: { announcementId: 'a4' } } as any);

    expect(mockWebPushService.sendToUsers).toHaveBeenCalledWith(
      ['owner1', 'p1', 'p2'],
      expect.objectContaining({
        title: 'Session bientôt !',
        body: `Votre session "Soon Session" commence dans 30 minutes`,
        targetUrl: '/',
      })
    );
  });

  it('should send reminder with 1 hour if session > 1h', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      owner: { id: 'owner1' },
      participants: [{ id: 'p1' }],
      announcement: { title: 'Later Session', sessionDate: now + 7200 }, // 2h
    } as any);

    await task.sendReminder({ data: { announcementId: 'a5' } } as any);

    expect(mockWebPushService.sendToUsers).toHaveBeenCalledWith(
      ['owner1', 'p1'],
      expect.objectContaining({
        title: 'Session bientôt !',
        body: `Votre session "Later Session" commence dans 1 heure`,
        targetUrl: '/',
      })
    );
  });

  it('should call findAnnouncementWithDetails with correct id', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(null);

    await task.sendReminder({ data: { announcementId: 'a6' } } as any);

    expect(mockQueryHandler.findAnnouncementWithDetails).toHaveBeenCalledWith('a6');
  });

  it('should propagate errors from queryHandler', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockRejectedValue(new Error('Query failed'));

    await expect(task.sendReminder({ data: { announcementId: 'a7' } } as any)).rejects.toThrow(
      'Query failed'
    );
  });

  it('should propagate errors from webPushService', async () => {
    mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue({
      owner: { id: 'owner1' },
      participants: [{ id: 'p1' }],
      announcement: { title: 'Later Session', sessionDate: now + 7200 },
    } as any);
    mockWebPushService.sendToUsers.mockRejectedValue(new Error('Push failed'));

    await expect(task.sendReminder({ data: { announcementId: 'a8' } } as any)).rejects.toThrow(
      'Push failed'
    );
  });
  describe('createDiscordChannel', () => {
    it('should do nothing if announcement not found', async () => {
      mockQueryHandler.findAnnouncementForDiscordChannel.mockResolvedValue(null);

      await task.createDiscordChannel({ data: { announcementId: 'a1' } } as any);

      expect(mockDiscordBotService.createChannelName).not.toHaveBeenCalled();
      expect(mockAnnouncementRepository.updateDiscordChannelId).not.toHaveBeenCalled();
    });

    it('should do nothing if no participants', async () => {
      mockQueryHandler.findAnnouncementForDiscordChannel.mockResolvedValue({
        owner: { discordId: 'owner1' },
        participants: [],
        announcement: { title: 'My Title' },
      } as any);

      await task.createDiscordChannel({ data: { announcementId: 'a2' } } as any);

      expect(mockDiscordBotService.createChannelName).not.toHaveBeenCalled();
      expect(mockAnnouncementRepository.updateDiscordChannelId).not.toHaveBeenCalled();
    });

    it('should create channel and update repository when ok', async () => {
      mockQueryHandler.findAnnouncementForDiscordChannel.mockResolvedValue({
        owner: { discordId: 'owner1' },
        participants: [{ discordId: 'p1' }, { discordId: 'p2' }],
        announcement: { title: 'Session Title' },
      } as any);

      (mockDiscordBotService.createChannelName as jest.Mock).mockReturnValue(
        '[abcd] Session Title'
      );
      (mockDiscordBotService.createVoiceChannelWithParticipants as jest.Mock).mockResolvedValue(
        'channel123'
      );

      await task.createDiscordChannel({ data: { announcementId: 'a3' } } as any);

      expect(mockDiscordBotService.createChannelName).toHaveBeenCalledWith('a3', 'Session Title');
      expect(mockDiscordBotService.createVoiceChannelWithParticipants).toHaveBeenCalledWith(
        '[abcd] Session Title',
        'owner1',
        ['p1', 'p2']
      );
      expect(mockAnnouncementRepository.updateDiscordChannelId).toHaveBeenCalledWith(
        'a3',
        'channel123'
      );
    });

    it('should still update repository with undefined if creation fails', async () => {
      mockQueryHandler.findAnnouncementForDiscordChannel.mockResolvedValue({
        owner: { discordId: 'owner1' },
        participants: [{ discordId: 'p1' }],
        announcement: { title: 'Fail Session' },
      } as any);

      (mockDiscordBotService.createChannelName as jest.Mock).mockReturnValue('fail-name');
      (mockDiscordBotService.createVoiceChannelWithParticipants as jest.Mock).mockRejectedValue(
        new Error('Discord down')
      );

      await task.createDiscordChannel({ data: { announcementId: 'a4' } } as any);

      expect(mockAnnouncementRepository.updateDiscordChannelId).toHaveBeenCalledWith(
        'a4',
        undefined
      );
    });
  });

  describe('cleanupDiscordChannel', () => {
    it('should do nothing if no announcement', async () => {
      mockQueryHandler.findAnnouncementForDiscordChannel.mockResolvedValue(null);

      await task.cleanupDiscordChannel({ data: { announcementId: 'c1' } } as any);

      expect(mockDiscordBotService.deleteVoiceChannel).not.toHaveBeenCalled();
    });

    it('should do nothing if no discordChannelId', async () => {
      mockQueryHandler.findAnnouncementForDiscordChannel.mockResolvedValue({
        announcement: { discordChannelId: null },
      } as any);

      await task.cleanupDiscordChannel({ data: { announcementId: 'c2' } } as any);

      expect(mockDiscordBotService.deleteVoiceChannel).not.toHaveBeenCalled();
    });

    it('should delete channel and update repository if discordChannelId exists', async () => {
      mockQueryHandler.findAnnouncementForDiscordChannel.mockResolvedValue({
        announcement: { discordChannelId: 'chan42' },
      } as any);

      await task.cleanupDiscordChannel({ data: { announcementId: 'c3' } } as any);

      expect(mockDiscordBotService.deleteVoiceChannel).toHaveBeenCalledWith('chan42');
      expect(mockAnnouncementRepository.updateDiscordChannelId).toHaveBeenCalledWith('c3', null);
    });
  });
});
