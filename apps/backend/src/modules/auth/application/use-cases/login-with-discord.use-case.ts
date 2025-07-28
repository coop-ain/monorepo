import { Inject, Injectable } from '@nestjs/common';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../../../user/domain/ports/user.repository.interface';
import { User } from '../../../user/domain/entities/user.entity';
import { DiscordUserDto } from '../dtos/discord-user.dto';
import { TokensDto } from '../dtos/tokens.dto';
import { JwtTokenService } from '../../infrastructure/services/jwt-token.service';

@Injectable()
export class LoginWithDiscordUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    private readonly jwtTokenService: JwtTokenService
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
