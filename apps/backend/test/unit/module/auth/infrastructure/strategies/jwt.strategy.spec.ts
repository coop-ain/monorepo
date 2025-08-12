import { JwtStrategy } from '../../../../../../src/modules/auth/infrastructure/strategies/jwt.strategy';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import { JwtPayload } from '../../../../../../src/modules/auth/infrastructure/types/jwt-payload.type';

describe('JwtStrategy', () => {
  let jwtStrategy: JwtStrategy;
  let mockConfigService: jest.Mocked<ConfigService>;

  beforeEach(() => {
    mockConfigService = {
      get: jest.fn(),
    } as any;

    mockConfigService.get.mockReturnValue('test-jwt-secret');
    jwtStrategy = new JwtStrategy(mockConfigService);
  });

  describe('validate', () => {
    it('should return userId when payload is valid', async () => {
      const mockPayload: JwtPayload = {
        sub: 'user123',
        username: 'testuser',
        email: 'test@example.com',
      };

      const result = await jwtStrategy.validate(mockPayload);

      expect(result).toEqual({ userId: 'user123' });
    });

    it('should throw UnauthorizedException when sub is missing', async () => {
      const invalidPayload = {
        sub: '',
        username: 'testuser',
        email: 'test@example.com',
      } as JwtPayload;

      await expect(jwtStrategy.validate(invalidPayload)).rejects.toThrow(
        new UnauthorizedException('Invalid token payload')
      );
    });

    it('should throw UnauthorizedException when sub is undefined', async () => {
      const invalidPayload = {
        username: 'testuser',
        email: 'test@example.com',
      } as any;

      await expect(jwtStrategy.validate(invalidPayload)).rejects.toThrow(
        new UnauthorizedException('Invalid token payload')
      );
    });
  });
});
