import { PaginationResponseDto } from '../../../../shared/application/dto/pagination-response.dto';
import { GameLightDto } from '../../../game/application/dtos/game-light.dto';

export const LIBRARY_QUERY_HANDLER = Symbol('LIBRARY_QUERY_HANDLER');

export abstract class ILibraryQueryHandler {
  abstract findUserLibrary(
    userId: string,
    options: { limit: number; offset: number }
  ): Promise<PaginationResponseDto<GameLightDto>>;
}
