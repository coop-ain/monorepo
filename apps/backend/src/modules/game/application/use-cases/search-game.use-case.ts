import { GAME_REPOSITORY, IGameRepository } from '../../domain/ports/game.repository.interface';
import { Inject, Injectable } from '@nestjs/common';
import { PaginationResponseDto } from '@shared/src/lib/dto/pagination-response.dto';
import { GameSearchDto } from '../dtos/game-search.dto';
import { GameLightDto } from '../dtos/game-light.dto';

@Injectable()
export class SearchGameUseCase {
  constructor(
    @Inject(GAME_REPOSITORY)
    private readonly gameRepository: IGameRepository
  ) {}

  async execute(request: GameSearchDto): Promise<PaginationResponseDto<GameLightDto>> {
    return this.gameRepository.search(request);
  }
}
