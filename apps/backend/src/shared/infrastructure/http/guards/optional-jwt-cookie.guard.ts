import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtPayload } from '../../../../modules/auth/infrastructure/types/jwt-payload.type';
import { JwtTokenService } from '../../../../modules/auth/infrastructure/services/jwt-token.service';
import { AUTH_CONFIG } from '../../../config/auth.config';

@Injectable()
export class OptionalJwtCookieGuard implements CanActivate {
  constructor(private readonly jwtTokenService: JwtTokenService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    if (!request.cookies) {
      request.user = null;
      return true;
    }
    const token = request.cookies[AUTH_CONFIG.ACCESS_COOKIE_NAME];

    if (token) {
      try {
        const userPayload: JwtPayload = await this.jwtTokenService.verifyToken(token);
        if (!userPayload) throw new UnauthorizedException('Invalid token');
        request.user = userPayload;
      } catch (error) {
        throw new UnauthorizedException(`Invalid token : ${error.message}`);
      }
    }

    return true;
  }
}
