import { IGameRepository } from '../../../../domain/ports/game.repository.interface';
import { Injectable } from '@nestjs/common';
import { IGDBService } from '../../../external/igdb/igdb.service';
import { PrismaGameRepository } from '../../database/postgres/repositories/game.repository';
import { Game } from '../../../../domain/entities/game.entity';
import { IgdbGameMapper } from '../../../external/igdb/igdb-game.mapper';
import { PaginationResponseDto } from '../../../../../../shared/application/dto/pagination-response.dto';
import { GameSearchDto } from '../../../../application/dtos/game-search.dto';

@Injectable()
export class CompositeGameRepository implements IGameRepository {
  constructor(
    private readonly postgres: PrismaGameRepository,
    private readonly igdbService: IGDBService
  ) {}
  async findById(id: string): Promise<Game | null> {
    return await this.postgres.findById(id);
  }
  async findByIgdbId(id: number): Promise<Game | null> {
    const game = await this.postgres.findByIgdbId(id);
    if (game) return game;
    const igdbGame = await this.igdbService.getGameById(id);
    if (!igdbGame) return null;
    return await this.postgres.save(IgdbGameMapper.toDomain(igdbGame));
  }

  async search(query: GameSearchDto): Promise<PaginationResponseDto<Game>> {
    let games: PaginationResponseDto<Game>;
    const gamesSavedInDB: Game[] = [];

    // 1. Check PostgreSQL
    const postgresGames = await this.postgres.search(query);

    // 2. Fallback to IGDB if insufficient results
    if (
      postgresGames.data.length === 0 ||
      (query.search == '' && postgresGames.data.length < query.limit)
    ) {
      const igdbSearchParams = { search: query.search, limit: query.limit, offset: query.offset };
      const igdbGames = await this.igdbService.searchGames(igdbSearchParams);
      games = IgdbGameMapper.toPaginatedDomain(igdbGames);
      if (igdbGames.data.length != 0) {
        for (const newGame of games.data) {
          const dbGame = await this.postgres.save(newGame);
          gamesSavedInDB.push(dbGame);
        }
        games.data = gamesSavedInDB;
      }
    } else {
      games = postgresGames;
    }

    return games;
  }

  async save(game: Game): Promise<Game> {
    return await this.postgres.save(game);
  }

  async addGameToLibrary(userId: string, gameId: string): Promise<void> {
    return await this.postgres.addGameToLibrary(userId, gameId);
  }
  async isGameInLibrary(userId: string, gameId: string): Promise<boolean> {
    return await this.postgres.isGameInLibrary(userId, gameId);
  }
  async removeGameFromLibrary(userId: string, gameId: string): Promise<void> {
    return await this.postgres.removeGameFromLibrary(userId, gameId);
  }
  async getLibraryGames(
    userId: string,
    options: { limit: number; offset: number }
  ): Promise<PaginationResponseDto<Game>> {
    return await this.postgres.getLibraryGames(userId, options);
  }
  async findUserGamesByGameIds(userId: string, gameIds: string[]): Promise<string[]> {
    return await this.postgres.findUserGamesByGameIds(userId, gameIds);
  }
}
