import { Reflector } from '@nestjs/core';
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtTokenService } from '../../../../modules/auth/infrastructure/services/jwt-token.service';
import { JwtPayload } from '../../../../modules/auth/infrastructure/types/jwt-payload.type';
import { AUTH_CONFIG } from '../../../config/auth.config';

@Injectable()
export class JwtCookieAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtTokenService: JwtTokenService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<
      Request & {
        cookies: Record<string, string>;
        user?: JwtPayload;
      }
    >();
    if (!request.cookies) {
      throw new UnauthorizedException('No cookies found');
    }
    const token = request.cookies[AUTH_CONFIG.ACCESS_COOKIE_NAME];

    if (!token) throw new UnauthorizedException('No token provided');

    try {
      const userPayload: JwtPayload = await this.jwtTokenService.verifyToken(token);
      if (!userPayload) throw new UnauthorizedException('Invalid token');
      request.user = userPayload;
      return true;
    } catch (error) {
      throw new UnauthorizedException(`Invalid token : ${error.message}`);
    }
  }
}
