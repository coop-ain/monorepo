import { IGameRepository } from '../../../../domain/ports/game.repository.interface';
import { Injectable } from '@nestjs/common';
import { GameCache } from '../../cache/redis/repositories/game.cache';
import { IGDBService } from '../../../external/igdb/igdb.service';
import { PrismaGameRepository } from '../../database/postgres/repositories/game.repository';
import { Game } from '../../../../domain/entities/game.entity';
import { IgdbGameMapper } from '../../../external/igdb/igdb-game.mapper';
import { PaginationResponseDto } from '@shared/src/lib/dto/pagination-response.dto';
import { GameSearchDto } from '../../../../application/dtos/game-search.dto';
import { GameLightDto } from '../../../../application/dtos/game-light.dto';

@Injectable()
export class CompositeGameRepository implements IGameRepository {
  constructor(
    private readonly redis: GameCache,
    private readonly postgres: PrismaGameRepository,
    private readonly igdbService: IGDBService
  ) {}

  async findByIgdbId(id: number): Promise<Game | null> {
    const game = await this.postgres.findByIgdbId(id);
    if (game) return game;
    const igdbGame = await this.igdbService.getGameById(id);
    if (!igdbGame) return null;
    return await this.postgres.save(IgdbGameMapper.toDomain(igdbGame));
  }

  async search(query: GameSearchDto): Promise<PaginationResponseDto<GameLightDto>> {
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

    const lightGames = {
      ...games,
      data: GameLightDto.fromEntities(games.data),
    };

    await this.redis.setGameSearch(`${this.buildCacheKey(query)}`, lightGames);

    return lightGames;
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
