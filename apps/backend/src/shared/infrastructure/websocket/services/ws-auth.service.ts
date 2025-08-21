import { Injectable } from '@nestjs/common';
import { AUTH_CONFIG } from '../../../config/auth.config';
import { JwtTokenService } from '../../../../modules/auth/infrastructure/services/jwt-token.service';
import { SocketWithUser } from '../guards/ws-optional-jwt-guard';

@Injectable()
export class WsAuthService {
  constructor(private readonly jwtTokenService: JwtTokenService) {}

  async authenticateSocket(client: SocketWithUser): Promise<void> {
    try {
      const cookiesMap = this.parseCookies(client.handshake.headers.cookie);
      const token = cookiesMap[AUTH_CONFIG.ACCESS_COOKIE_NAME];

      if (!token) {
        client.user = null;
        return;
      }

      client.user = await this.jwtTokenService.verifyToken(token);
    } catch {
      client.user = null;
    }
  }

  private parseCookies(cookieHeader?: string): Record<string, string> {
    if (!cookieHeader) return {};

    const cookies: Record<string, string> = {};
    cookieHeader.split(';').forEach(cookie => {
      const [name, value] = cookie.trim().split('=');
      if (name && value) cookies[name] = value;
    });
    return cookies;
  }
}
