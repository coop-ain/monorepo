import { GAME_REPOSITORY, IGameRepository } from '../../domain/ports/game.repository.interface';
import { Inject, Injectable } from '@nestjs/common';
import { Game } from '../../domain/entities/game.entity';
import { PaginationResponseDto } from '@shared/src/lib/dto/pagination-response.dto';
import { GameSearchDto } from '../dtos/game-search.dto';

@Injectable()
export class SearchGameUseCase {
  constructor(
    @Inject(GAME_REPOSITORY)
    private readonly gameRepository: IGameRepository
  ) {}

  async execute(request: GameSearchDto): Promise<PaginationResponseDto<Game>> {
    return this.gameRepository.search(request);
  }
}
