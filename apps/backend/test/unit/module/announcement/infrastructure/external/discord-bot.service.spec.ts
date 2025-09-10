import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { ChannelType } from 'discord.js';
import { DiscordBotService } from '../../../../../../src/modules/announcement/infrastructure/external/discord/discord-bot.service';

describe('DiscordBotService', () => {
  let service: DiscordBotService;
  let configService: jest.Mocked<ConfigService>;
  let mockClient: any;
  let mockGuild: any;

  beforeEach(async () => {
    mockGuild = {
      id: 'guild123',
      roles: { everyone: { id: 'everyoneRole' } },
      members: {
        fetch: jest.fn().mockResolvedValue({ id: 'member1' }),
      },
      channels: {
        create: jest.fn().mockResolvedValue({
          id: 'channel123',
          name: 'test-channel',
          guild: {} as any,
          permissionOverwrites: { create: jest.fn() },
          delete: jest.fn(),
        }),
        cache: new Map(),
      },
    };
    mockClient = {
      login: jest.fn(),
      guilds: {
        cache: new Map([['guild123', mockGuild]]),
      },
    };
    configService = {
      get: jest.fn((key: string) => {
        if (key === 'DISCORD_GUILD_ID') return 'guild123';
        if (key === 'DISCORD_BOT_TOKEN') return 'fake-token';
      }),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [DiscordBotService, { provide: ConfigService, useValue: configService }],
    }).compile();

    service = module.get<DiscordBotService>(DiscordBotService);
    (service as any).client = mockClient;
    jest.spyOn(Logger.prototype, 'log').mockImplementation(() => {});
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});
  });

  describe('createChannelName', () => {
    it('should create a channel name with truncated id', () => {
      const name = service.createChannelName('abcd1234', 'My Title');
      expect(name).toBe('[abcd] My Title');
    });
  });

  describe('createVoiceChannel', () => {
    it('should create a voice channel', async () => {
      const channel = await service.createVoiceChannel('My Voice');
      expect(mockGuild.channels.create).toHaveBeenCalledWith({
        name: 'My Voice',
        type: ChannelType.GuildVoice,
      });
      expect(channel.id).toBe('channel123');
    });

    it('should throw if guild not found', async () => {
      (service as any).client.guilds.cache.clear();
      await expect(service.createVoiceChannel('fail')).rejects.toThrow(
        'Serveur Discord introuvable'
      );
    });
  });

  describe('createVoiceChannelWithParticipants', () => {
    it('should throw and delete channel if owner not found', async () => {
      const fakeChannel = {
        id: 'channelX',
        name: 'test',
        guild: mockGuild,
        permissionOverwrites: { create: jest.fn() },
        delete: jest.fn(),
      };

      mockGuild.channels.create.mockResolvedValue(fakeChannel);

      mockGuild.members.fetch = jest
        .fn()
        .mockImplementation((id: string) =>
          id === 'owner1' ? Promise.reject() : Promise.resolve({ id })
        );

      await expect(
        service.createVoiceChannelWithParticipants('MyChan', 'owner1', ['p1', 'p2'])
      ).rejects.toThrow('Owner owner1 not found in Discord server');

      expect(fakeChannel.delete).toHaveBeenCalledWith('Owner not found in guild');
    });
    it('should create a voice channel with owner and participants', async () => {
      const fakeChannel = {
        id: 'channel123',
        name: 'test-chan',
        guild: mockGuild,
        permissionOverwrites: { create: jest.fn() },
        delete: jest.fn(),
      };

      mockGuild.channels.create.mockResolvedValue(fakeChannel);

      mockGuild.members.fetch = jest.fn().mockImplementation((id: string) => {
        return Promise.resolve({ id });
      });

      const result = await service.createVoiceChannelWithParticipants('TestVoice', 'owner1', [
        'owner1',
        'p1',
        'p2',
      ]);

      expect(mockGuild.channels.create).toHaveBeenCalledWith({
        name: 'TestVoice',
        type: expect.any(Number),
      });

      expect(fakeChannel.permissionOverwrites.create).toHaveBeenCalledWith(
        { id: 'owner1' },
        expect.objectContaining({ ViewChannel: true, Connect: true })
      );

      expect(fakeChannel.permissionOverwrites.create).toHaveBeenCalledWith(
        { id: 'p1' },
        expect.objectContaining({ ViewChannel: true, Connect: true })
      );
      expect(fakeChannel.permissionOverwrites.create).toHaveBeenCalledWith(
        { id: 'p2' },
        expect.objectContaining({ ViewChannel: true, Connect: true })
      );

      expect(result).toBe('channel123');
    });
  });

  describe('deleteVoiceChannel', () => {
    it('should delete channel if exists', async () => {
      const fakeChannel = { delete: jest.fn() };
      mockGuild.channels.cache.set('toDelete', fakeChannel as any);

      await service.deleteVoiceChannel('toDelete');

      expect(fakeChannel.delete).toHaveBeenCalled();
    });

    it('should not throw if channel does not exist', async () => {
      await expect(service.deleteVoiceChannel('unknown')).resolves.not.toThrow();
    });
  });
});
