import { DiscordStrategy } from '../../../../../../src/modules/auth/infrastructure/strategies/discord.strategy';
import { ConfigService } from '@nestjs/config';

describe('DiscordStrategy', () => {
  let discordStrategy: DiscordStrategy;
  let mockConfigService: jest.Mocked<ConfigService>;

  beforeEach(() => {
    mockConfigService = {
      get: jest.fn(),
    } as any;

    mockConfigService.get.mockImplementation((key: string) => {
      const config = {
        DISCORD_CLIENT_ID: 'test-client-id',
        DISCORD_CLIENT_SECRET: 'test-client-secret',
        DISCORD_CALLBACK_URL: 'http://localhost:3000/auth/discord/callback',
      };
      return config[key];
    });

    discordStrategy = new DiscordStrategy(mockConfigService);
  });

  describe('validate', () => {
    it('should transform Discord profile to DiscordUserDto', async () => {
      const mockProfile = {
        id: '123456789',
        username: 'testuser',
        global_name: 'Test User',
        discriminator: '1234',
        avatar: 'avatar-hash',
        email: 'test@example.com',
      };

      const result = await discordStrategy.validate('access-token', 'refresh-token', mockProfile);

      expect(result).toEqual({
        discordId: '123456789',
        username: 'testuser',
        globalName: 'Test User',
        discriminator: '1234',
        avatar: 'avatar-hash',
        email: 'test@example.com',
      });
    });

    it('should handle missing optional fields', async () => {
      const mockProfile = {
        id: '987654321',
        username: 'basicuser',
      };

      const result = await discordStrategy.validate('access-token', 'refresh-token', mockProfile);

      expect(result).toEqual({
        discordId: '987654321',
        username: 'basicuser',
        globalName: undefined,
        discriminator: undefined,
        avatar: undefined,
        email: undefined,
      });
    });
  });
});
