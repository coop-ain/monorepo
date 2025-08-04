import { DomainException } from '../../../../shared/domain/exceptions/domain.exception';

export class UserException extends DomainException {
  readonly code: string;

  private constructor(message: string, code: string, details?: unknown) {
    super(message, details);
    this.code = code;
  }

  static notFound(identifier: string): UserException {
    return new UserException(`User not found`, 'USER_NOT_FOUND', { identifier });
  }

  static alreadyExists(email: string): UserException {
    return new UserException(`User with email already exists`, 'USER_ALREADY_EXISTS', { email });
  }

  static invalidDiscordId(discordId: string): UserException {
    return new UserException('Invalid Discord ID format', 'INVALID_DISCORD_ID', { discordId });
  }
}
