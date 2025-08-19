import { BadRequestException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AUTH_CONFIG } from '../../../../shared/config/auth.config';
import { TokensDto } from '../../application/dtos/tokens.dto';
import { JwtPayload } from '../types/jwt-payload.type';
import { IAuthService } from '../../domain/ports/auth.service.interface';
import { AuthCache } from '../persistance/redis/repositories/auth.cache';

@Injectable()
export class JwtTokenService implements IAuthService {
  private readonly logger = new Logger(JwtTokenService.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly cache: AuthCache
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
      userId: payload.sub,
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

  async verifyToken(token: string, isRefresh = false): Promise<JwtPayload | null> {
    const secret = isRefresh
      ? this.configService.get<string>('JWT_REFRESH_SECRET')
      : this.configService.get<string>('JWT_SECRET');
    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: secret,
      });
      return { sub: payload.sub, username: payload.username, email: payload.email };
    } catch {
      return null;
    }
  }

  async renewAuthentication(sessionToken: string): Promise<TokensDto> {
    const payload: JwtPayload | null = await this.verifyToken(sessionToken, true);
    if (!payload) {
      this.logger.warn('Refresh token verification returned null', {
        tokenPrefix: sessionToken.substring(0, 10) + '...',
      });
      throw new UnauthorizedException('Invalid refresh token');
    }

    const existingToken: JwtPayload | null = await this.cache.getRefreshToken(sessionToken);
    if (!existingToken) throw new UnauthorizedException('Refresh token not found or revoked');

    await this.cache.deleteRefreshToken(sessionToken);

    const newTokens = await this.authenticateUser(payload.sub, payload.username, payload.email);

    await this.cache.saveRefreshToken(newTokens.refreshToken, payload);

    return {
      userId: payload.sub,
      accessToken: newTokens.accessToken,
      refreshToken: newTokens.refreshToken,
    };
  }
  async logout(refreshToken: string): Promise<void> {
    await this.cache.deleteRefreshToken(refreshToken);
  }
}
