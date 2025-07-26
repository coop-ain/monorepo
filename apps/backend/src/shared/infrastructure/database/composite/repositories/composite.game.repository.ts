import { IGameRepository } from '../../../../../modules/game/domain/ports/game.repository.interface';
import { Inject, Injectable } from '@nestjs/common';
import { GameCache, REDIS_GAME_CACHE } from '../../redis/repositories/game.cache';
import { IGDBService } from '../../../external/igdb/igdb.service';
import { POSTGRES_GAME_REPOSITORY } from '../../postgresql/repositories/game.repository';
import { Game } from '../../../../../modules/game/domain/entities/game.entity';
import { IgdbGameMapper } from '../../../mappers/igdb-game.mapper';

@Injectable()
export class CompositeGameRepository implements IGameRepository {
  constructor(
    @Inject(REDIS_GAME_CACHE) private readonly redis: GameCache,
    @Inject(POSTGRES_GAME_REPOSITORY) private readonly postgres: IGameRepository,
    private readonly igdbService: IGDBService
  ) {}

  async findByIgdbId(id: number): Promise<Game | null> {
    const game = await this.postgres.findByIgdbId(id);
    if (game) return game;
    const igdbGame = await this.igdbService.getGameById(id);
    if (!igdbGame) return null;
    return await this.postgres.save(IgdbGameMapper.toDomain(igdbGame));
  }

  async search(query: string): Promise<Game[]> {
    // 1. Check Redis cache
    const cached = await this.redis.getGameSearch(`search:${query}`);
    if (cached) return cached;

    // 2. Check PostgreSQL
    const games = await this.postgres.search(query);

    // 3. Fallback to IGDB if insufficient results
    if (games.length === 0) {
      const igdbSearchParams = { search: query };
      const igdbGames = await this.igdbService.searchGames(igdbSearchParams);
      if (igdbGames.games.length != 0) {
        for (const igdbGame of igdbGames.games) {
          const savedGame = await this.postgres.save(IgdbGameMapper.toDomain(igdbGame));
          games.push(savedGame);
        }
      }
    }

    await this.redis.setGameSearch(`${query}`, games);

    return games;
  }

  async save(game: Game): Promise<Game> {
    return await this.postgres.save(game);
  }
}
