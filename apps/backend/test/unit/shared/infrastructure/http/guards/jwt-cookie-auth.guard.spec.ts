import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtCookieAuthGuard } from '../../../../../../src/shared/infrastructure/http/guards/jwt-cookie-auth.guard';
import { Reflector } from '@nestjs/core';
import { JwtTokenService } from '../../../../../../src/modules/auth/infrastructure/services/jwt-token.service';
import { AUTH_CONFIG } from '../../../../../../src/shared/config/auth.config';

describe('JwtCookieAuthGuard', () => {
  let guard: JwtCookieAuthGuard;
  let reflector: Reflector;
  let jwtTokenService: JwtTokenService;

  const mockContext = (cookies: Record<string, string> = {}, isPublic = false): ExecutionContext =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({
          cookies,
        }),
      }),
      getHandler: () => ({}),
      getClass: () => ({}),
    }) as any;

  beforeEach(() => {
    reflector = {
      getAllAndOverride: jest.fn(),
    } as unknown as Reflector;

    jwtTokenService = {
      verifyToken: jest.fn(),
    } as unknown as JwtTokenService;

    guard = new JwtCookieAuthGuard(reflector, jwtTokenService);
  });

  it('should allow access to public routes', async () => {
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue(true);
    const context = mockContext();
    await expect(guard.canActivate(context)).resolves.toBe(true);
  });

  it('should throw if no cookies are found', async () => {
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue(false);

    const context = {
      switchToHttp: () => ({
        getRequest: () => ({}),
      }),
      getHandler: () => ({}),
      getClass: () => ({}),
    } as any;

    await expect(guard.canActivate(context)).rejects.toThrow(
      new UnauthorizedException('No cookies found')
    );
  });

  it('should throw if no token is found', async () => {
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue(false);

    const context = mockContext({});
    await expect(guard.canActivate(context)).rejects.toThrow(
      new UnauthorizedException('No token provided')
    );
  });

  it('should throw if token is invalid', async () => {
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue(false);
    (jwtTokenService.verifyToken as jest.Mock).mockRejectedValue(new Error('Bad signature'));

    const context = mockContext({
      [AUTH_CONFIG.ACCESS_COOKIE_NAME]: 'fakeToken',
    });

    await expect(guard.canActivate(context)).rejects.toThrow(
      new UnauthorizedException('Invalid token: Bad signature')
    );
  });

  it('should allow access if token is valid', async () => {
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue(false);
    (jwtTokenService.verifyToken as jest.Mock).mockResolvedValue({
      sub: '123',
      username: 'testuser',
    });

    const context = mockContext({
      [AUTH_CONFIG.ACCESS_COOKIE_NAME]: 'validToken',
    });

    await expect(guard.canActivate(context)).resolves.toBe(true);
  });
});
