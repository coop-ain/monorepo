import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  GAME_REPOSITORY,
  IGameRepository,
} from '../../../game/domain/ports/game.repository.interface';
import { IUserRepository, USER_REPOSITORY } from '../../domain/ports/user.repository.interface';
import { UserException } from '../../domain/exceptions/user.exceptions';
import { PaginationResponseDto } from '../../../../shared/application/dto/pagination-response.dto';
import { GameLightDto } from '../../../game/application/dtos/game-light.dto';

@Injectable()
export class GetMyLibraryUseCase {
  constructor(
    @Inject(GAME_REPOSITORY)
    private readonly gameRepository: IGameRepository,
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository
  ) {}

  async execute(
    userId: string,
    options: { limit: number; offset: number }
  ): Promise<PaginationResponseDto<GameLightDto>> {
    if (!userId || typeof userId !== 'string' || userId.length < 5) {
      throw new BadRequestException('Invalid user ID');
    }

    const user = await this.userRepository.findById(userId);
    if (!user) throw UserException.notFound(userId);

    const libraryGames = await this.gameRepository.getLibraryGames(userId, options);

    return {
      ...libraryGames,
      data: libraryGames.data.map(game => GameLightDto.fromEntity(game)),
    };
  }
}
