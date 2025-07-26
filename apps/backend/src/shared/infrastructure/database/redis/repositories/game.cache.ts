import { Injectable, Logger } from '@nestjs/common';
import { RedisConfigurationService } from '../redis.configuration.service';
import { Game } from '../../../../../modules/game/domain/entities/game.entity';
import { CACHE_TTL } from '../../../../config/cache.config';

interface SerializedGame {
  id: string;
  igdbId: number;
  name: string;
  slug: string;
  coverUrl: string;
  storyline?: string;
  summary?: string;
  firstReleaseDate?: number;
  hypes?: number;
  totalRating?: number;
  totalRatingCount?: number;
  alternativeNames: string[];
  genres: string[];
  platforms: string[];
  artworkUrls: string[];
  createdAt?: number;
  updatedAt?: number;
}

export const REDIS_GAME_CACHE = Symbol('REDIS_GAME_CACHE');

@Injectable()
export class GameCache {
  private readonly logger = new Logger(GameCache.name);

  constructor(private readonly redis: RedisConfigurationService) {}

  async setGameSearch(query: string, games: Game[]): Promise<void> {
    try {
      const serialized = games.map(this.serializeGame);
      await this.redis.set(`game:search:${query}`, JSON.stringify(serialized), CACHE_TTL.NEW);
    } catch (error) {
      this.logger.error(`Erreur lors de la sauvegarde de la recherche ${query}:`, error);
    }
  }

  async getGameSearch(query: string): Promise<Game[] | null> {
    const cached = await this.redis.get(`game:search:${query}`);
    if (!cached) return null;
    const data = JSON.parse(cached);
    await this.redis.expire(`game:search:${query}`, CACHE_TTL.REFRESH);
    return data.map(this.deserializeGame);
  }

  private serializeGame(game: Game): SerializedGame {
    return {
      id: game.id,
      igdbId: game.igdbId,
      name: game.name,
      slug: game.slug,
      coverUrl: game.coverUrl,
      storyline: game.storyline,
      summary: game.summary,
      firstReleaseDate: game.firstReleaseDate,
      hypes: game.hypes,
      totalRating: game.totalRating,
      totalRatingCount: game.totalRatingCount,
      alternativeNames: game.alternativeNames,
      genres: game.genres,
      platforms: game.platforms,
      artworkUrls: game.artworkUrls,
      createdAt: game.createdAt,
      updatedAt: game.updatedAt,
    };
  }

  private deserializeGame(data: SerializedGame): Game {
    return new Game(
      data.id,
      data.igdbId,
      data.name,
      data.slug,
      data.coverUrl,
      data.storyline,
      data.summary,
      data.firstReleaseDate,
      data.hypes,
      data.totalRating,
      data.totalRatingCount,
      data.alternativeNames || [],
      data.genres || [],
      data.platforms || [],
      data.artworkUrls || [],
      data.createdAt,
      data.updatedAt
    );
  }
}
