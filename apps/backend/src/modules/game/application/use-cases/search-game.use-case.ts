import { GAME_REPOSITORY, IGameRepository } from '../../domain/ports/game.repository.interface';
import { Inject, Injectable } from '@nestjs/common';
import { Game } from '../../domain/entities/game.entity';

export interface SearchGameRequest {
  query: string;
  limit?: number;
  offset?: number;
}

@Injectable()
export class SearchGameUseCase {
  constructor(
    @Inject(GAME_REPOSITORY)
    private readonly gameRepository: IGameRepository
  ) {}

  async execute(request: SearchGameRequest): Promise<Game[]> {
    const { query, limit = 20, offset = 0 } = request;

    if (!query.trim()) {
      return [];
    }

    return this.gameRepository.search(query.trim(), limit, offset);
  }
}
