import { Inject, Injectable } from '@nestjs/common';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../../../user/domain/ports/user.repository.interface';
import { User } from '../../../user/domain/entities/user.entity';
import { DiscordUserDto } from '../dtos/discord-user.dto';
import { TokensDto } from '../dtos/tokens.dto';
import { AUTH_SERVICE, IAuthService } from '../../domain/ports/auth.service.interface';

@Injectable()
export class LoginWithDiscordUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    @Inject(AUTH_SERVICE) private readonly jwtTokenService: IAuthService
  ) {}

  async execute(discordUser: DiscordUserDto): Promise<TokensDto> {
    const user = await this.findOrCreateUser(discordUser);
    return await this.jwtTokenService.authenticateUser(user.id, user.username, user.email);
  }

  private async findOrCreateUser(discordUser: DiscordUserDto): Promise<User> {
    const existingUser = await this.userRepository.findByDiscordId(discordUser.discordId);
    if (existingUser) return existingUser;
    return await this.userRepository.create(discordUser);
  }
}
