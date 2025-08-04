import { UnauthorizedException } from '@nestjs/common';
import { OptionalJwtCookieGuard } from '../../../../../../src/shared/infrastructure/http/guards/optional-jwt-cookie.guard';
import { JwtTokenService } from '../../../../../../src/modules/auth/infrastructure/services/jwt-token.service';
import { AUTH_CONFIG } from '../../../../../../src/shared/config/auth.config';

describe('OptionalJwtCookieGuard', () => {
  let guard: OptionalJwtCookieGuard;
  let jwtTokenService: JwtTokenService;

  const createMockContext = (cookies: Record<string, string> = {}) =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({
          cookies,
        }),
      }),
    }) as any;

  beforeEach(() => {
    jwtTokenService = {
      verifyToken: jest.fn(),
    } as unknown as JwtTokenService;

    guard = new OptionalJwtCookieGuard(jwtTokenService);
  });

  it('should allow if no cookies are present', async () => {
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({}),
      }),
    } as any;

    await expect(guard.canActivate(context)).resolves.toBe(true);
  });

  it('should allow if no token is present in cookies', async () => {
    const context = createMockContext({});
    await expect(guard.canActivate(context)).resolves.toBe(true);
  });

  it('should throw if token is invalid', async () => {
    (jwtTokenService.verifyToken as jest.Mock).mockRejectedValue(new Error('invalid signature'));

    const context = createMockContext({
      [AUTH_CONFIG.ACCESS_COOKIE_NAME]: 'bad.token.value',
    });

    await expect(guard.canActivate(context)).rejects.toThrow(
      new UnauthorizedException('Invalid token: invalid signature')
    );
  });

  it('should attach user if token is valid', async () => {
    const mockUser = { sub: '123', username: 'foo' };
    (jwtTokenService.verifyToken as jest.Mock).mockResolvedValue(mockUser);

    const request = {
      cookies: {
        [AUTH_CONFIG.ACCESS_COOKIE_NAME]: 'valid.token.value',
      },
    };

    const context = {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as any;

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect((request as any).user).toEqual(mockUser);
  });
});
