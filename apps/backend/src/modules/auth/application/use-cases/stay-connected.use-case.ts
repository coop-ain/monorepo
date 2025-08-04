import { Inject, Injectable } from '@nestjs/common';
import { AUTH_SERVICE, IAuthService } from '../../domain/ports/auth.service.interface';
import { TokensDto } from '../dtos/tokens.dto';
import { UserDto } from '../../../user/application/dto/user.dto';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../../../user/domain/ports/user.repository.interface';
import { UserException } from '../../../user/domain/exceptions/user.exceptions';

@Injectable()
export class StayConnectedUseCase {
  constructor(
    @Inject(AUTH_SERVICE) private readonly authService: IAuthService,
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository
  ) {}

  async execute(refreshToken: string): Promise<{
    tokens: TokensDto;
    user: UserDto;
  }> {
    const tokens = await this.authService.renewAuthentication(refreshToken);
    const user = await this.userRepository.findById(tokens.userId);
    if (!user) throw UserException.notFound(tokens.userId);
    return {
      tokens,
      user: UserDto.fromEntity(user),
    };
  }
}
