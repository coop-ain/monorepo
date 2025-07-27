import { IGameRepository } from '../../../../../modules/game/domain/ports/game.repository.interface';
import { Inject, Injectable } from '@nestjs/common';
import { GameCache, REDIS_GAME_CACHE } from '../../redis/repositories/game.cache';
import { IGDBService } from '../../../external/igdb/igdb.service';
import {
  POSTGRES_GAME_REPOSITORY,
  PrismaGameRepository,
} from '../../postgresql/repositories/game.repository';
import { Game } from '../../../../../modules/game/domain/entities/game.entity';
import { IgdbGameMapper } from '../../../mappers/igdb-game.mapper';
import { PaginationResponseDto } from '@shared/src/lib/dto/pagination-response.dto';
import { GameSearchDto } from '../../../../../modules/game/application/dtos/game-search.dto';

@Injectable()
export class CompositeGameRepository implements IGameRepository {
  constructor(
    @Inject(REDIS_GAME_CACHE) private readonly redis: GameCache,
    @Inject(POSTGRES_GAME_REPOSITORY) private readonly postgres: PrismaGameRepository,
    private readonly igdbService: IGDBService
  ) {}

  async findByIgdbId(id: number): Promise<Game | null> {
    const game = await this.postgres.findByIgdbId(id);
    if (game) return game;
    const igdbGame = await this.igdbService.getGameById(id);
    if (!igdbGame) return null;
    return await this.postgres.save(IgdbGameMapper.toDomain(igdbGame));
  }

  async search(query: GameSearchDto): Promise<PaginationResponseDto<Game>> {
    let games: PaginationResponseDto<Game>;

    // 1. Check Redis cache
    const cached = await this.redis.getGameSearch(`${this.buildCacheKey(query)}`);
    if (cached) {
      return cached;
    }

    // 2. Check PostgreSQL
    const postgresGames = await this.postgres.search(query);

    // 3. Fallback to IGDB if insufficient results
    if (
      postgresGames.data.length === 0 ||
      (query.search == '' && postgresGames.data.length < query.limit)
    ) {
      const igdbSearchParams = { search: query.search, limit: query.limit, offset: query.offset };
      const igdbGames = await this.igdbService.searchGames(igdbSearchParams);
      games = IgdbGameMapper.toPaginatedDomain(igdbGames);
      if (igdbGames.data.length != 0) {
        for (const newGame of games.data) {
          await this.postgres.save(newGame);
        }
      }
    } else {
      games = postgresGames;
    }

    await this.redis.setGameSearch(`${this.buildCacheKey(query)}`, games);

    return games;
  }

  async save(game: Game): Promise<Game> {
    return await this.postgres.save(game);
  }

  private buildCacheKey(query: GameSearchDto): string {
    const search = (query.search || '').toLowerCase().trim().replace(/\s+/g, '_');
    const limit = query.limit || 20;
    const offset = query.offset || 0;

    return `search:${search}:limit${limit}:offset${offset}`;
  }
}
