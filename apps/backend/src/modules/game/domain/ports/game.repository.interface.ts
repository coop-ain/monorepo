import { Game } from '../entities/game.entity';

export const GAME_REPOSITORY = Symbol('GAME_REPOSITORY');

export abstract class IGameRepository {
  abstract findByIgdbId(igdbId: number): Promise<Game | null>;

  abstract search(query: string, limit?: number, offset?: number): Promise<Game[]>;

  abstract save(game: Game): Promise<Game>;
}
