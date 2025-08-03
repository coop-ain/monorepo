import { Game } from '../entities/game.entity';
import { PaginationResponseDto } from '@root/shared/src/lib/dto/pagination-response.dto';
import { GameSearchDto } from '../../application/dtos/game-search.dto';
import { GameLightDto } from '../../application/dtos/game-light.dto';

export const GAME_REPOSITORY = Symbol('GAME_REPOSITORY');

export abstract class IGameRepository {
  abstract findByIgdbId(igdbId: number): Promise<Game | null>;

  abstract search(query: GameSearchDto): Promise<PaginationResponseDto<GameLightDto>>;

  abstract save(game: Game): Promise<Game>;
}
