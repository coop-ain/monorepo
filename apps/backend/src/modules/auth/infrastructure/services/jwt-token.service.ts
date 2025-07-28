import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AUTH_CONFIG } from '../../../../shared/config/auth.config';
import { TokensDto } from '../../application/dtos/tokens.dto';
import { JwtPayload } from '../types/jwt-payload.type';
import { IAuthService } from '../../domain/ports/auth.service.interface';

@Injectable()
export class JwtTokenService implements IAuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}

  async authenticateUser(userId: string, username: string, email: string): Promise<TokensDto> {
    const payload: JwtPayload = {
      sub: userId,
      username: username,
      email: email,
    };

    const accessToken: string = await this.generateToken(payload);

    const refreshToken: string = await this.generateToken(payload, true);

    return {
      accessToken,
      refreshToken,
    };
  }

  async generateToken(payload: JwtPayload, isRefresh = false): Promise<string> {
    const secret = isRefresh
      ? this.configService.get<string>('JWT_REFRESH_SECRET')
      : this.configService.get<string>('JWT_SECRET');
    const expiresIn = isRefresh
      ? AUTH_CONFIG.REFRESH_TOKEN_EXPIRY
      : AUTH_CONFIG.ACCESS_TOKEN_EXPIRY;
    return this.jwtService.signAsync(payload, {
      secret: secret,
      expiresIn: expiresIn,
    });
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

  renewAuthentication(sessionToken: string): Promise<TokensDto> {
    return Promise.resolve(undefined);
  }
}
