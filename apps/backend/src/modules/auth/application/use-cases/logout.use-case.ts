import { Injectable } from '@nestjs/common';
import { AuthCache } from '../../infrastructure/persistance/redis/repositories/auth.cache';

@Injectable()
export class LogoutUseCase {
  constructor(private readonly cache: AuthCache) {}

  async execute(refreshToken: string): Promise<void> {
    await this.cache.deleteRefreshToken(refreshToken);
  }
}
