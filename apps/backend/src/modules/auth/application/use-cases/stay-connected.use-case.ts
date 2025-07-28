import { Inject, Injectable } from '@nestjs/common';
import { AUTH_SERVICE, IAuthService } from '../../domain/ports/auth.service.interface';
import { TokensDto } from '../dtos/tokens.dto';

@Injectable()
export class StayConnectedUseCase {
  constructor(
    @Inject(AUTH_SERVICE)
    private readonly authRepository: IAuthService
  ) {}

  async execute(email: string): Promise<TokensDto> {
    return null;
  }
}
