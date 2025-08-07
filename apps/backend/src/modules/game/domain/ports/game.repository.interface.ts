import { Game } from '../entities/game.entity';
import { PaginationResponseDto } from '../../../../shared/application/dto/pagination-response.dto';
import { GameSearchDto } from '../../application/dtos/game-search.dto';

export const GAME_REPOSITORY = Symbol('GAME_REPOSITORY');

export abstract class IGameRepository {
  abstract findById(id: string): Promise<Game | null>;
  abstract findByIgdbId(igdbId: number): Promise<Game | null>;

  abstract search(query: GameSearchDto): Promise<PaginationResponseDto<Game>>;

  abstract save(game: Game): Promise<Game>;

  abstract addGameToLibrary(userId: string, gameId: string): Promise<void>;
  abstract isGameInLibrary(userId: string, gameId: string): Promise<boolean>;
  abstract removeGameFromLibrary(userId: string, gameId: string): Promise<void>;
  abstract getLibraryGames(
    userId: string,
    options: { limit: number; offset: number }
  ): Promise<PaginationResponseDto<Game>>;
  abstract findUserGamesByGameIds(userId: string, gameIds: string[]): Promise<string[]>;
}
