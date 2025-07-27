import { Inject, Injectable } from '@nestjs/common';
import { AUTH_REPOSITORY, IAuthRepository } from '../../domain/ports/auth.repository.interface';
import { TokensDto } from './login.use-case';

@Injectable()
export class StayConnectedUseCase {
  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: IAuthRepository
  ) {}

  async execute(email: string): Promise<TokensDto> {
    return null;
  }
}
