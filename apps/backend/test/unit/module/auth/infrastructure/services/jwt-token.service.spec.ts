import { JwtTokenService } from '../../../../../../src/modules/auth/infrastructure/services/jwt-token.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthCache } from '../../../../../../src/modules/auth/infrastructure/persistance/redis/repositories/auth.cache';
import { BadRequestException } from '@nestjs/common';
import { TokensDto } from '../../../../../../src/modules/auth/application/dtos/tokens.dto';

describe('JwtTokenService', () => {
  let service: JwtTokenService;
  let jwtService: jest.Mocked<JwtService>;
  let configService: jest.Mocked<ConfigService>;
  let cache: jest.Mocked<AuthCache>;

  const mockPayload = { sub: 'user-id', username: 'Test', email: 'test@mail.com' };

  beforeEach(() => {
    jwtService = {
      signAsync: jest.fn(),
      verifyAsync: jest.fn(),
    } as any;

    configService = {
      get: jest.fn().mockReturnValue('jwt-secret'),
    } as any;

    cache = {
      getRefreshToken: jest.fn(),
      deleteRefreshToken: jest.fn(),
      saveRefreshToken: jest.fn(),
    } as any;

    service = new JwtTokenService(jwtService, configService, cache);
  });

  it('should generate tokens on authenticateUser', async () => {
    jwtService.signAsync
      .mockResolvedValueOnce('access-token')
      .mockResolvedValueOnce('refresh-token');

    const result = await service.authenticateUser('user-id', 'Test', 'test@mail.com');

    expect(jwtService.signAsync).toHaveBeenCalledTimes(2);
    expect(result).toEqual<TokensDto>({
      userId: 'user-id',
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });
  });

  it('should return payload when verifyToken is valid', async () => {
    jwtService.verifyAsync.mockResolvedValue(mockPayload);

    const result = await service.verifyToken('valid-token');

    expect(result).toEqual(mockPayload);
  });

  it('should return null when verifyToken throws', async () => {
    jwtService.verifyAsync.mockRejectedValue(new Error('Invalid token'));

    const result = await service.verifyToken('invalid-token');

    expect(result).toBeNull();
  });

  it('should renew tokens successfully', async () => {
    jwtService.verifyAsync.mockResolvedValue(mockPayload);
    cache.getRefreshToken.mockResolvedValue(mockPayload);
    jwtService.signAsync
      .mockResolvedValueOnce('new-access-token')
      .mockResolvedValueOnce('new-refresh-token');

    const result = await service.renewAuthentication('refresh-token');

    expect(cache.deleteRefreshToken).toHaveBeenCalledWith('refresh-token');
    expect(cache.saveRefreshToken).toHaveBeenCalledWith('new-refresh-token', mockPayload);
    expect(result).toEqual({
      userId: mockPayload.sub,
      accessToken: 'new-access-token',
      refreshToken: 'new-refresh-token',
    });
  });

  it('should throw BadRequestException if token is invalid', async () => {
    jwtService.verifyAsync.mockResolvedValue(null);

    await expect(service.renewAuthentication('invalid')).rejects.toThrow(BadRequestException);
  });

  it('should throw BadRequestException if no token found in cache', async () => {
    jwtService.verifyAsync.mockResolvedValue(mockPayload);
    cache.getRefreshToken.mockResolvedValue(null);

    await expect(service.renewAuthentication('refresh')).rejects.toThrow(
      new BadRequestException('No token found')
    );
  });
});
