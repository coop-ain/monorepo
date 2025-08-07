import { Injectable, Logger } from '@nestjs/common';
import { RedisConfigurationService } from '../../../../../../../shared/infrastructure/database/redis/redis.configuration.service';
import { CACHE_TTL } from '../../../../../../../shared/config/cache.config';
import { PaginationResponseDto } from '../../../../../../../shared/application/dto/pagination-response.dto';
import { GameLightDto } from '../../../../../application/dtos/game-light.dto';
import { GameSearchDto } from '../../../../../application/dtos/game-search.dto';

@Injectable()
export class GameCache {
  private readonly logger = new Logger(GameCache.name);

  constructor(private readonly redis: RedisConfigurationService) {}

  async setGameSearch(
    request: GameSearchDto,
    games: PaginationResponseDto<GameLightDto>
  ): Promise<void> {
    const key = this.buildSearchGameCacheKey(request);
    try {
      await this.redis.set(`game:search:${key}`, JSON.stringify(games), CACHE_TTL.NEW);
    } catch (error) {
      this.logger.error(`Erreur lors de la sauvegarde de la recherche ${key}`, error);
    }
  }

  async getGameSearch(request: GameSearchDto): Promise<PaginationResponseDto<GameLightDto> | null> {
    if (!request) return null;
    const key = this.buildSearchGameCacheKey(request);
    this.logger.debug(`Recherche de ${key} dans le cache sur la clé : game:search:${key}`);
    const cached = await this.redis.get(`game:search:${key}`);
    if (!cached) {
      this.logger.debug(`no cache for ${key}`);
      return null;
    }
    const data = JSON.parse(cached);
    await this.redis.expire(`game:search:${key}`, CACHE_TTL.REFRESH);
    this.logger.debug(`cache hit for ${key} : ${data}`);
    return data;
  }

  private buildSearchGameCacheKey(query: GameSearchDto): string {
    const search = (query.search || '').toLowerCase().trim().replace(/\s+/g, '_');
    const limit = query.limit || 20;
    const offset = query.offset || 0;

    return `search:${search}:limit${limit}:offset${offset}`;
  }
}
