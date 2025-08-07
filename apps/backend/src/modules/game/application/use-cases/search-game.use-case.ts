import { GAME_REPOSITORY, IGameRepository } from '../../domain/ports/game.repository.interface';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { PaginationResponseDto } from '../../../../shared/application/dto/pagination-response.dto';
import { GameSearchDto } from '../dtos/game-search.dto';
import { GameLightDto } from '../dtos/game-light.dto';
import { GameCache } from '../../infrastructure/persistance/cache/redis/repositories/game.cache';
import { ConnectedUser } from '../../../../shared/infrastructure/http/decorators/get-connected-user.decorator';
import { GameException } from '../../domain/exceptions/game.exceptions';

@Injectable()
export class SearchGameUseCase {
  private readonly logger = new Logger(SearchGameUseCase.name);
  constructor(
    @Inject(GAME_REPOSITORY)
    private readonly gameRepository: IGameRepository,
    private readonly cache: GameCache
  ) {}

  async execute(
    request: GameSearchDto,
    user?: ConnectedUser
  ): Promise<PaginationResponseDto<GameLightDto>> {
    if (!request) throw GameException.invalidSearchRequest();
    // 1. Récupérer depuis le cache
    let lightGames: PaginationResponseDto<GameLightDto>;
    const cachedLightGames = await this.cache.getGameSearch(request);

    if (cachedLightGames) {
      lightGames = cachedLightGames;
    } else {
      const games = await this.gameRepository.search(request);
      lightGames = {
        ...games,
        data: GameLightDto.fromEntities(games.data),
      };
      await this.cache.setGameSearch(request, lightGames);
    }

    // 2. Si pas d'utilisateur connecté, retourner tel quel
    if (!user) return lightGames;
    this.logger.debug('User ID provided, enriching games with isInUserLibrary');
    // 3. Utilisateur connecté : enrichir avec isInUserLibrary
    const gameIds = lightGames.data.map(dto => dto.id);
    const userGameIds = await this.gameRepository.findUserGamesByGameIds(user.id, gameIds);
    const userGameIdsSet = new Set(userGameIds);

    const enrichedGames = lightGames.data.map(dto => ({
      ...dto,
      isInUserLibrary: userGameIdsSet.has(dto.id),
    }));

    return {
      ...lightGames,
      data: enrichedGames,
    };
  }
}
