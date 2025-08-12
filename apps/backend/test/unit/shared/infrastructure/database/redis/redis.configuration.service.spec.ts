import { RedisConfigurationService } from '../../../../../../src/shared/infrastructure/database/redis/redis.configuration.service';
import { ConfigService } from '@nestjs/config';

// Mock Redis and config
jest.mock('redis', () => ({
  createClient: jest.fn(),
}));

jest.mock('../../../../../../src/shared/infrastructure/database/redis/redis.config', () => ({
  getRedisConfig: jest.fn(),
}));

import { createClient } from 'redis';
import { getRedisConfig } from '../../../../../../src/shared/infrastructure/database/redis/redis.config';

describe('RedisConfigurationService', () => {
  let service: RedisConfigurationService;
  let mockConfigService: jest.Mocked<ConfigService>;
  let mockRedisClient: any;

  beforeEach(() => {
    mockRedisClient = {
      connect: jest.fn(),
      quit: jest.fn(),
      set: jest.fn(),
      get: jest.fn(),
      exists: jest.fn(),
      expire: jest.fn(),
      del: jest.fn(),
      sAdd: jest.fn(),
      sMembers: jest.fn(),
      sRem: jest.fn(),
      sIsMember: jest.fn(),
      sCard: jest.fn(),
      on: jest.fn(),
    };

    mockConfigService = { get: jest.fn() } as any;
    (getRedisConfig as jest.Mock).mockReturnValue({
      host: 'localhost',
      port: 6379,
      password: null,
      tls: false,
    });
    (createClient as jest.Mock).mockReturnValue(mockRedisClient);

    service = new RedisConfigurationService(mockConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('set and get', () => {
    it('should set and get value', async () => {
      mockRedisClient.get.mockResolvedValue('test-value');

      await service.set('test-key', 'test-value');
      const result = await service.get('test-key');

      expect(mockRedisClient.set).toHaveBeenCalledWith('test-key', 'test-value');
      expect(result).toBe('test-value');
    });

    it('should set value with expiration', async () => {
      await service.set('test-key', 'test-value', 3600);

      expect(mockRedisClient.set).toHaveBeenCalledWith('test-key', 'test-value', { EX: 3600 });
    });
  });

  describe('exists and delete', () => {
    it('should check if key exists', async () => {
      mockRedisClient.exists.mockResolvedValue(1);

      const result = await service.exists('test-key');

      expect(result).toBe(true);
    });

    it('should delete key', async () => {
      mockRedisClient.del.mockResolvedValue(1);

      const result = await service.delete('test-key');

      expect(result).toBe(true);
    });
  });

  describe('set operations', () => {
    it('should add to set and get set members', async () => {
      mockRedisClient.sMembers.mockResolvedValue(['item1', 'item2']);

      await service.addToSet('test-set', 'item1');
      const members = await service.getSet('test-set');

      expect(mockRedisClient.sAdd).toHaveBeenCalledWith('test-set', 'item1');
      expect(members).toEqual(['item1', 'item2']);
    });

    it('should check set membership', async () => {
      mockRedisClient.sIsMember.mockResolvedValue(true);

      const result = await service.isInSet('test-set', 'item1');

      expect(result).toBe(true);
    });
  });
});
