import { Test, TestingModule } from '@nestjs/testing';
import { WsAuthService } from '../../../../../../../src/shared/infrastructure/websocket/services/ws-auth.service';
import { JwtTokenService } from '../../../../../../../src/modules/auth/infrastructure/services/jwt-token.service';
import { SocketWithUser } from '../../../../../../../src/shared/infrastructure/websocket/guards/ws-optional-jwt-guard';
import { AUTH_CONFIG } from '../../../../../../../src/shared/config/auth.config';

describe('WsAuthService', () => {
  let service: WsAuthService;
  let jwtTokenService: jest.Mocked<JwtTokenService>;

  const createMockSocket = (cookieHeader?: string): SocketWithUser =>
    ({
      handshake: {
        headers: {
          cookie: cookieHeader,
        },
      },
      user: undefined,
    }) as any;

  beforeEach(async () => {
    const mockJwtTokenService = {
      verifyToken: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [WsAuthService, { provide: JwtTokenService, useValue: mockJwtTokenService }],
    }).compile();

    service = module.get<WsAuthService>(WsAuthService);
    jwtTokenService = module.get(JwtTokenService);
  });

  describe('authenticateSocket', () => {
    it('should authenticate user with valid token', async () => {
      const mockUser = { sub: 'user123', username: 'testuser', email: 'user@email.com' };
      const token = 'valid.jwt.token';
      const cookieHeader = `${AUTH_CONFIG.ACCESS_COOKIE_NAME}=${token}; other=value`;
      const socket = createMockSocket(cookieHeader);

      jwtTokenService.verifyToken.mockResolvedValue(mockUser);

      await service.authenticateSocket(socket);

      expect(jwtTokenService.verifyToken).toHaveBeenCalledWith(token);
      expect(socket.user).toEqual(mockUser);
    });

    it('should set user to null when no cookie header', async () => {
      const socket = createMockSocket();

      await service.authenticateSocket(socket);

      expect(socket.user).toBeNull();
      expect(jwtTokenService.verifyToken).not.toHaveBeenCalled();
    });

    it('should set user to null when access token not found in cookies', async () => {
      const cookieHeader = 'other=value; another=test';
      const socket = createMockSocket(cookieHeader);

      await service.authenticateSocket(socket);

      expect(socket.user).toBeNull();
      expect(jwtTokenService.verifyToken).not.toHaveBeenCalled();
    });

    it('should set user to null when token verification fails', async () => {
      const token = 'invalid.jwt.token';
      const cookieHeader = `${AUTH_CONFIG.ACCESS_COOKIE_NAME}=${token}`;
      const socket = createMockSocket(cookieHeader);

      jwtTokenService.verifyToken.mockRejectedValue(new Error('Invalid token'));

      await service.authenticateSocket(socket);

      expect(jwtTokenService.verifyToken).toHaveBeenCalledWith(token);
      expect(socket.user).toBeNull();
    });
  });

  describe('parseCookies', () => {
    it('should parse valid cookie string correctly', () => {
      const cookieHeader = 'name1=value1; name2=value2; name3=value3';

      const result = (service as any).parseCookies(cookieHeader);

      expect(result).toEqual({
        name1: 'value1',
        name2: 'value2',
        name3: 'value3',
      });
    });

    it('should return empty object for undefined cookie header', () => {
      const result = (service as any).parseCookies(undefined);

      expect(result).toEqual({});
    });

    it('should return empty object for empty cookie header', () => {
      const result = (service as any).parseCookies('');

      expect(result).toEqual({});
    });

    it('should handle single cookie', () => {
      const cookieHeader = 'single=value';

      const result = (service as any).parseCookies(cookieHeader);

      expect(result).toEqual({ single: 'value' });
    });

    it('should handle cookies with spaces', () => {
      const cookieHeader = ' name1 = value1 ; name2=value2;  name3 = value3  ';
      const result = (service as any).parseCookies(cookieHeader);

      expect(result).toEqual({
        'name1 ': ' value1',
        name2: 'value2',
        'name3 ': ' value3',
      });
    });

    it('should skip malformed cookies', () => {
      const cookieHeader = 'valid=value; malformed; another=good';

      const result = (service as any).parseCookies(cookieHeader);

      expect(result).toEqual({
        valid: 'value',
        another: 'good',
      });
    });

    it('should handle cookies with equals in value', () => {
      const cookieHeader =
        'jwt=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWV9.TJVA95OrM7E2cBab30RMHrHDcEfxjoYZgeFONFh7HgQ';

      const result = (service as any).parseCookies(cookieHeader);

      expect(result.jwt).toContain('eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9');
    });
  });
});
