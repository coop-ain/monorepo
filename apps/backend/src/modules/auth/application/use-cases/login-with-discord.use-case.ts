import { Inject, Injectable } from '@nestjs/common';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../../../user/domain/ports/user.repository.interface';
import { User } from '../../../user/domain/entities/user.entity';
import { DiscordUserDto } from '../dtos/discord-user.dto';
import { TokensDto } from '../dtos/tokens.dto';
import { AUTH_SERVICE, IAuthService } from '../../domain/ports/auth.service.interface';
import { AuthCache } from '../../infrastructure/persistance/redis/repositories/auth.cache';
import { UserException } from '../../../user/domain/exceptions/user.exceptions';

@Injectable()
export class LoginWithDiscordUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    @Inject(AUTH_SERVICE) private readonly authService: IAuthService,
    private readonly cache: AuthCache
  ) {}

  async execute(discordUser: DiscordUserDto): Promise<TokensDto> {
    const user = await this.findOrCreateUser(discordUser);
    const tokens = await this.authService.authenticateUser(user.id, user.username, user.email);
    await this.cache.saveRefreshToken(tokens.refreshToken, {
      sub: user.id,
      email: user.email,
      username: user.username,
    });
    return tokens;
  }

  private async findOrCreateUser(discordUser: DiscordUserDto): Promise<User> {
    const existingUser = await this.userRepository.findByDiscordId(discordUser.discordId);
    if (existingUser) return existingUser;
    if (discordUser.email) {
      const userWithEmail = await this.userRepository.findByEmail(discordUser.email);
      if (userWithEmail) {
        throw UserException.alreadyExists(discordUser.email);
      }
    }
    const createUserData = User.createFromDiscordAuth(discordUser);
    return await this.userRepository.create(createUserData);
  }
}
