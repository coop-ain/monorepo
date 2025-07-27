import { Injectable, Logger } from '@nestjs/common';
import { RedisConfigurationService } from '../redis.configuration.service';

export const REDIS_AUTH_CACHE = Symbol('REDIS_AUTH_CACHE');

export interface RefreshTokenData {
  userId: string;
  createdAt: number;
}

@Injectable()
export class AuthCache {
  private readonly logger = new Logger(AuthCache.name);

  constructor(private readonly redis: RedisConfigurationService) {}

  async saveRefreshToken(token: string, userId: string, ttlSeconds: number): Promise<void> {
    try {
      const data: RefreshTokenData = {
        userId,
        createdAt: Date.now(),
      };

      await this.redis.set(`refresh:${token}`, JSON.stringify(data), ttlSeconds);
      await this.redis.addToSet(`user:${userId}:tokens`, token);

      this.logger.debug(`Refresh token saved for user ${userId}`);
    } catch (error) {
      this.logger.error(`Error saving refresh token for user ${userId}:`, error);
      throw error;
    }
  }

  async getRefreshToken(token: string): Promise<RefreshTokenData | null> {
    try {
      const data = await this.redis.get(`refresh:${token}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      this.logger.error(`Error retrieving refresh token:`, error);
      return null;
    }
  }

  async deleteRefreshToken(token: string): Promise<void> {
    try {
      const tokenData = await this.getRefreshToken(token);

      await this.redis.delete(`refresh:${token}`);

      if (tokenData) {
        await this.redis.removeFromSet(`user:${tokenData.userId}:tokens`, token);
      }

      this.logger.debug(`Refresh token deleted`);
    } catch (error) {
      this.logger.error(`Error deleting refresh token:`, error);
      throw error;
    }
  }

  async deleteAllUserTokens(userId: string): Promise<void> {
    try {
      const userTokensKey = `user:${userId}:tokens`;
      const tokens = await this.redis.getSet(userTokensKey);

      if (tokens && tokens.length > 0) {
        const deletePromises = tokens.map(token => this.redis.delete(`refresh:${token}`));
        await Promise.all(deletePromises);

        await this.redis.delete(userTokensKey);

        this.logger.debug(`All tokens deleted for user ${userId} (${tokens.length} tokens)`);
      }
    } catch (error) {
      this.logger.error(`Error deleting all tokens for user ${userId}:`, error);
      throw error;
    }
  }

  async getUserActiveTokensCount(userId: string): Promise<number> {
    try {
      const tokens = await this.redis.getSet(`user:${userId}:tokens`);
      return tokens ? tokens.length : 0;
    } catch (error) {
      this.logger.error(`Error counting user tokens:`, error);
      return 0;
    }
  }
}
