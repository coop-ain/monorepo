import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AUTH_CONFIG } from '../../../../shared/config/auth.config';

@Injectable()
export class JwtTokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}

  async generateToken(userId: string, isRefresh = false): Promise<string> {
    const secret = isRefresh
      ? this.configService.get<string>('JWT_REFRESH_SECRET')
      : this.configService.get<string>('JWT_SECRET');
    const expiresIn = isRefresh
      ? AUTH_CONFIG.REFRESH_TOKEN_EXPIRY
      : AUTH_CONFIG.ACCESS_TOKEN_EXPIRY;
    return this.jwtService.signAsync(
      { userId },
      {
        secret: secret,
        expiresIn: expiresIn,
      }
    );
  }

  async verifyToken(token: string, isRefresh = false): Promise<{ userId: string } | null> {
    const secret = isRefresh
      ? this.configService.get<string>('JWT_REFRESH_SECRET')
      : this.configService.get<string>('JWT_SECRET');
    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: secret,
      });
      return { userId: payload.sub };
    } catch {
      return null;
    }
  }
}
