import { DomainException } from '../../../../shared/domain/exceptions/domain.exception';

export class AuthException extends DomainException {
  readonly code: string;

  private constructor(message: string, code: string, details?: unknown) {
    super(message, details);
    this.code = code;
  }

  static invalidToken(): AuthException {
    return new AuthException('The provided token is invalid or malformed', 'INVALID_TOKEN');
  }

  static expiredToken(): AuthException {
    return new AuthException('The token has expired', 'EXPIRED_TOKEN');
  }

  static missingToken(): AuthException {
    return new AuthException('Authentication token is required', 'MISSING_TOKEN');
  }

  static invalidCredentials(): AuthException {
    return new AuthException('Invalid username or password', 'INVALID_CREDENTIALS');
  }

  static accountDisabled(userId: string): AuthException {
    return new AuthException('Account has been disabled', 'ACCOUNT_DISABLED', { userId });
  }

  static refreshTokenNotFound(): AuthException {
    return new AuthException(
      'Refresh token not found or has been revoked',
      'REFRESH_TOKEN_NOT_FOUND'
    );
  }

  static discordAuthFailed(reason?: string): AuthException {
    return new AuthException('Discord authentication failed', 'DISCORD_AUTH_FAILED', { reason });
  }
}
