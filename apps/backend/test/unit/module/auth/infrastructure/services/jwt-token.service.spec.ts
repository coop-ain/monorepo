import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtTokenService } from '../../../../../../src/modules/auth/infrastructure/services/jwt-token.service';
import { AuthCache } from '../../../../../../src/modules/auth/infrastructure/persistance/redis/repositories/auth.cache';
import { JwtPayload } from '../../../../../../src/modules/auth/infrastructure/types/jwt-payload.type';

describe('JwtTokenService', () => {
  let service: JwtTokenService;
  let jwtService: Partial<JwtService>;
  let configService: Partial<ConfigService>;
  let cache: Partial<AuthCache>;

  beforeEach(() => {
    jwtService = {
      signAsync: jest.fn(),
      verifyAsync: jest.fn(),
    };
    configService = {
      get: jest.fn(),
    };
    cache = {
      getRefreshToken: jest.fn(),
      saveRefreshToken: jest.fn(),
      deleteRefreshToken: jest.fn(),
    };

    service = new JwtTokenService(
      jwtService as JwtService,
      configService as ConfigService,
      cache as AuthCache
    );
  });

  describe('authenticateUser', () => {
    it('should generate access and refresh tokens and return TokensDto', async () => {
      (configService.get as jest.Mock).mockImplementation((key: string) => {
        if (key === 'JWT_SECRET') return 'access-secret';
        if (key === 'JWT_REFRESH_SECRET') return 'refresh-secret';
      });

      (jwtService.signAsync as jest.Mock)
        .mockResolvedValueOnce('access-token')
        .mockResolvedValueOnce('refresh-token');

      const result = await service.authenticateUser('user1', 'user1name', 'user1@email.com');

      expect(jwtService.signAsync).toHaveBeenCalledTimes(2);

      expect(jwtService.signAsync).toHaveBeenNthCalledWith(
        1,
        { sub: 'user1', username: 'user1name', email: 'user1@email.com' },
        { secret: 'access-secret', expiresIn: expect.anything() }
      );
      expect(jwtService.signAsync).toHaveBeenNthCalledWith(
        2,
        { sub: 'user1', username: 'user1name', email: 'user1@email.com' },
        { secret: 'refresh-secret', expiresIn: expect.anything() }
      );

      expect(result).toEqual({
        userId: 'user1',
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      });
    });
  });

  describe('generateToken', () => {
    it('should call jwtService.signAsync with access token secret by default', async () => {
      (configService.get as jest.Mock).mockReturnValue('secret');
      (jwtService.signAsync as jest.Mock).mockResolvedValue('signed-token');

      const token = await service.generateToken({ sub: 'id', username: 'u', email: 'e' });

      expect(configService.get).toHaveBeenCalledWith('JWT_SECRET');
      expect(jwtService.signAsync).toHaveBeenCalledWith(
        { sub: 'id', username: 'u', email: 'e' },
        { secret: 'secret', expiresIn: expect.anything() }
      );
      expect(token).toBe('signed-token');
    });

    it('should call jwtService.signAsync with refresh token secret if isRefresh=true', async () => {
      (configService.get as jest.Mock).mockReturnValue('refresh-secret');
      (jwtService.signAsync as jest.Mock).mockResolvedValue('refresh-signed-token');

      const token = await service.generateToken({ sub: 'id', username: 'u', email: 'e' }, true);

      expect(configService.get).toHaveBeenCalledWith('JWT_REFRESH_SECRET');
      expect(jwtService.signAsync).toHaveBeenCalledWith(
        { sub: 'id', username: 'u', email: 'e' },
        { secret: 'refresh-secret', expiresIn: expect.anything() }
      );
      expect(token).toBe('refresh-signed-token');
    });
  });

  describe('verifyToken', () => {
    it('should return payload if token is valid', async () => {
      (configService.get as jest.Mock).mockReturnValue('secret');
      (jwtService.verifyAsync as jest.Mock).mockResolvedValue({
        sub: 'user1',
        username: 'user1name',
        email: 'user1@email.com',
      });

      const payload = await service.verifyToken('token');

      expect(payload).toEqual({
        sub: 'user1',
        username: 'user1name',
        email: 'user1@email.com',
      });
    });

    it('should return null if verification throws', async () => {
      (configService.get as jest.Mock).mockReturnValue('secret');
      (jwtService.verifyAsync as jest.Mock).mockRejectedValue(new Error('invalid token'));

      const payload = await service.verifyToken('token');

      expect(payload).toBeNull();
    });
  });

  describe('renewAuthentication', () => {
    const sessionToken = 'session-token';
    const payload: JwtPayload = { sub: 'userId', username: 'username', email: 'email' };

    beforeEach(() => {
      jest.spyOn(service['logger'], 'warn').mockImplementation(() => {});
    });

    it('should throw BadRequestException if verifyToken returns null', async () => {
      jest.spyOn(service, 'verifyToken').mockResolvedValueOnce(null);

      await expect(service.renewAuthentication(sessionToken)).rejects.toThrow(
        UnauthorizedException
      );
      expect(service['logger'].warn).toHaveBeenCalled();
    });

    it('should throw BadRequestException if no token found in cache', async () => {
      jest.spyOn(service, 'verifyToken').mockResolvedValueOnce(payload);
      (cache.getRefreshToken as jest.Mock).mockResolvedValue(null);

      await expect(service.renewAuthentication(sessionToken)).rejects.toThrow(
        UnauthorizedException
      );
    });

    it('should delete old token, generate new tokens and save refresh token in cache', async () => {
      jest.spyOn(service, 'verifyToken').mockResolvedValueOnce(payload);
      (cache.getRefreshToken as jest.Mock).mockResolvedValue(payload);
      (cache.deleteRefreshToken as jest.Mock).mockResolvedValue(undefined);
      jest.spyOn(service, 'authenticateUser').mockResolvedValue({
        userId: payload.sub,
        accessToken: 'new-access',
        refreshToken: 'new-refresh',
      });
      (cache.saveRefreshToken as jest.Mock).mockResolvedValue(undefined);

      const tokens = await service.renewAuthentication(sessionToken);

      expect(cache.deleteRefreshToken).toHaveBeenCalledWith(sessionToken);
      expect(service.authenticateUser).toHaveBeenCalledWith(
        payload.sub,
        payload.username,
        payload.email
      );
      expect(cache.saveRefreshToken).toHaveBeenCalledWith('new-refresh', payload);

      expect(tokens).toEqual({
        userId: payload.sub,
        accessToken: 'new-access',
        refreshToken: 'new-refresh',
      });
    });
  });

  describe('logout', () => {
    it('should delete refresh token in cache', async () => {
      (cache.deleteRefreshToken as jest.Mock).mockResolvedValue(undefined);

      await service.logout('refresh-token');

      expect(cache.deleteRefreshToken).toHaveBeenCalledWith('refresh-token');
    });
  });
});
