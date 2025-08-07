import { Inject, Injectable } from '@nestjs/common';
import { AUTH_SERVICE, IAuthService } from '../../domain/ports/auth.service.interface';

@Injectable()
export class LogoutUseCase {
  constructor(@Inject(AUTH_SERVICE) private readonly authService: IAuthService) {}

  async execute(refreshToken: string): Promise<void> {
    await this.authService.logout(refreshToken);
  }
}
