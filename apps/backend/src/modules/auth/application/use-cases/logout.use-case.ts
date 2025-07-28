import { Inject, Injectable } from '@nestjs/common';
import { AUTH_SERVICE, IAuthService } from '../../domain/ports/auth.service.interface';
import { AuthCache } from '../../infrastructure/persistance/redis/repositories/auth.cache';

@Injectable()
export class LogoutUseCase {
  constructor(
    @Inject(AUTH_SERVICE) private readonly authService: IAuthService,
    private readonly cache: AuthCache
  ) {}

  async execute(refreshToken: string): Promise<void> {
    await this.cache.deleteRefreshToken(refreshToken);
    return null;
  }
}
