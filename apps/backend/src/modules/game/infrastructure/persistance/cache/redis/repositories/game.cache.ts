import { Injectable, Logger } from '@nestjs/common';
import { RedisConfigurationService } from '../../../../../../../shared/infrastructure/database/redis/redis.configuration.service';
import { CACHE_TTL } from '../../../../../../../shared/config/cache.config';
import { PaginationResponseDto } from '@shared/src/lib/dto/pagination-response.dto';
import { GameLightDto } from '../../../../../application/dtos/game-light.dto';

@Injectable()
export class GameCache {
  private readonly logger = new Logger(GameCache.name);

  constructor(private readonly redis: RedisConfigurationService) {}

  async setGameSearch(query: string, games: PaginationResponseDto<GameLightDto>): Promise<void> {
    try {
      await this.redis.set(`game:search:${query}`, JSON.stringify(games), CACHE_TTL.NEW);
    } catch (error) {
      this.logger.error(`Erreur lors de la sauvegarde de la recherche ${query}:`, error);
    }
  }

  async getGameSearch(query: string): Promise<PaginationResponseDto<GameLightDto> | null> {
    this.logger.debug(`Recherche de ${query} dans le cache sur la clé : game:search:${query}`);
    const cached = await this.redis.get(`game:search:${query}`);
    if (!cached) {
      this.logger.debug(`no cache for ${query}`);
      return null;
    }
    const data = JSON.parse(cached);
    await this.redis.expire(`game:search:${query}`, CACHE_TTL.REFRESH);
    this.logger.debug(`cache hit for ${query} : ${data}`);
    return data;
  }
}
