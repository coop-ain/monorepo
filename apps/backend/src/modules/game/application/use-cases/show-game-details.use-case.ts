import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { GAME_REPOSITORY, IGameRepository } from '../../domain/ports/game.repository.interface';
import { GameException } from '../../domain/exceptions/game.exceptions';
import { GameDto } from '../dtos/game.dto';
import { ConnectedUser } from '../../../../shared/infrastructure/http/decorators/get-connected-user.decorator';

@Injectable()
export class ShowGameDetailsUseCase {
  constructor(
    @Inject(GAME_REPOSITORY)
    private readonly gameRepository: IGameRepository
  ) {}

  async execute(igdbId: number, user?: ConnectedUser): Promise<GameDto> {
    if (!Number.isInteger(igdbId) || igdbId <= 0 || igdbId > 999999999) {
      throw new BadRequestException('Invalid IGDB ID provided');
    }
    const game = await this.gameRepository.findByIgdbId(igdbId);
    if (!game) {
      throw GameException.notFound(igdbId);
    }
    if (!user) return GameDto.fromEntity(game);
    const isInUserLibrary = await this.gameRepository.isGameInLibrary(user.id, game.id);
    return GameDto.fromEntity(game, isInUserLibrary);
  }
}
