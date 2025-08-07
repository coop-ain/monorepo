import { DomainException } from '../../../../shared/domain/exceptions/domain.exception';

export class GameException extends DomainException {
  readonly code: string;

  private constructor(message: string, code: string, details?: unknown) {
    super(message, details);
    this.code = code;
  }

  static notFound(id: number | string): GameException {
    return new GameException('Game not found', 'GAME_NOT_FOUND', { id });
  }

  static searchFailed(query: string, cause?: Error): GameException {
    return new GameException('Failed to search games', 'GAME_SEARCH_FAILED', {
      query,
      cause: cause?.message,
    });
  }

  static igdbApiUnavailable(): GameException {
    return new GameException('IGDB API is temporarily unavailable', 'IGDB_API_UNAVAILABLE');
  }

  static rateLimitExceeded(): GameException {
    return new GameException('IGDB API rate limit exceeded', 'IGDB_RATE_LIMIT_EXCEEDED');
  }
  static invalidSearchRequest(): GameException {
    return new GameException('Search request cannot be undefined', 'INVALID_SEARCH_REQUEST');
  }
}
