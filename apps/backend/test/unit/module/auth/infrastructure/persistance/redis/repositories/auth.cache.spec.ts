import { AuthCache } from '../../../../../../../../src/modules/auth/infrastructure/persistance/redis/repositories/auth.cache';
import { RedisConfigurationService } from '../../../../../../../../src/shared/infrastructure/database/redis/redis.configuration.service';
import { JwtPayload } from '../../../../../../../../src/modules/auth/infrastructure/types/jwt-payload.type';

describe('AuthCache', () => {
  let authCache: AuthCache;
  let mockRedis: jest.Mocked<RedisConfigurationService>;

  beforeEach(() => {
    mockRedis = {
      set: jest.fn(),
      get: jest.fn(),
      delete: jest.fn(),
      getSet: jest.fn(),
    } as any;

    authCache = new AuthCache(mockRedis);
  });

  const mockPayload: JwtPayload = {
    sub: 'user123',
    username: 'testuser',
    email: 'test@example.com',
  };

  describe('saveRefreshToken', () => {
    it('should save refresh token with TTL', async () => {
      await authCache.saveRefreshToken('token123', mockPayload);

      expect(mockRedis.set).toHaveBeenCalledWith(
        'refresh:token123',
        JSON.stringify(mockPayload),
        expect.any(Number)
      );
    });

    it('should throw error when Redis fails', async () => {
      mockRedis.set.mockRejectedValue(new Error('Redis error'));

      await expect(authCache.saveRefreshToken('token123', mockPayload)).rejects.toThrow(
        'Redis error'
      );
    });
  });

  describe('getRefreshToken', () => {
    it('should return parsed JWT payload when token exists', async () => {
      mockRedis.get.mockResolvedValue(JSON.stringify(mockPayload));

      const result = await authCache.getRefreshToken('token123');

      expect(result).toEqual(mockPayload);
      expect(mockRedis.get).toHaveBeenCalledWith('refresh:token123');
    });

    it('should return null when token not found', async () => {
      mockRedis.get.mockResolvedValue(null);

      const result = await authCache.getRefreshToken('invalid-token');

      expect(result).toBeNull();
    });

    it('should return null when Redis throws error', async () => {
      mockRedis.get.mockRejectedValue(new Error('Redis error'));

      const result = await authCache.getRefreshToken('token123');

      expect(result).toBeNull();
    });
  });

  describe('deleteRefreshToken', () => {
    it('should delete existing token', async () => {
      mockRedis.get.mockResolvedValue(JSON.stringify(mockPayload));
      mockRedis.delete.mockResolvedValue(true);

      await authCache.deleteRefreshToken('token123');

      expect(mockRedis.delete).toHaveBeenCalledWith('refresh:token123');
    });

    it('should handle non-existing token gracefully', async () => {
      mockRedis.get.mockResolvedValue(null);

      await authCache.deleteRefreshToken('invalid-token');

      expect(mockRedis.delete).not.toHaveBeenCalled();
    });
  });

  describe('deleteAllUserTokens', () => {
    it('should delete all user tokens', async () => {
      mockRedis.getSet.mockResolvedValue(['token1', 'token2']);
      mockRedis.delete.mockResolvedValue(true);

      await authCache.deleteAllUserTokens('user123');

      expect(mockRedis.delete).toHaveBeenCalledWith('refresh:token1');
      expect(mockRedis.delete).toHaveBeenCalledWith('refresh:token2');
      expect(mockRedis.delete).toHaveBeenCalledWith('user:user123:tokens');
    });

    it('should handle user with no tokens', async () => {
      mockRedis.getSet.mockResolvedValue([]);

      await authCache.deleteAllUserTokens('user123');

      expect(mockRedis.delete).toHaveBeenCalledTimes(0);
    });
  });
});
