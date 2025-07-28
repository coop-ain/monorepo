import { Inject, Injectable } from '@nestjs/common';
import { AUTH_SERVICE, IAuthService } from '../../domain/ports/auth.service.interface';
import { TokensDto } from '../dtos/tokens.dto';

@Injectable()
export class StayConnectedUseCase {
  constructor(@Inject(AUTH_SERVICE) private readonly authService: IAuthService) {}

  async execute(refreshToken: string): Promise<TokensDto> {
    return await this.authService.renewAuthentication(refreshToken);
  }
}
