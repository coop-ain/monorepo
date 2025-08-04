import { StayConnectedUseCase } from '../../../../../../src/modules/auth/application/use-cases/stay-connected.use-case';
import { IAuthService } from '../../../../../../src/modules/auth/domain/ports/auth.service.interface';
import { IUserRepository } from '../../../../../../src/modules/user/domain/ports/user.repository.interface';
import { User } from '../../../../../../src/modules/user/domain/entities/user.entity';
import { TokensDto } from '../../../../../../src/modules/auth/application/dtos/tokens.dto';

describe('StayConnectedUseCase', () => {
  let useCase: StayConnectedUseCase;
  let authService: jest.Mocked<IAuthService>;
  let userRepository: jest.Mocked<IUserRepository>;

  beforeEach(() => {
    authService = {
      renewAuthentication: jest.fn(),
    } as any;

    userRepository = {
      findById: jest.fn(),
    } as any;

    useCase = new StayConnectedUseCase(authService, userRepository);
  });

  it('should renew tokens and return user DTO', async () => {
    const refreshToken = 'refresh-token';
    const mockTokens: TokensDto = {
      accessToken: 'new-access-token',
      refreshToken: 'new-refresh-token',
      userId: 'user123',
    };

    const mockUser = new User(
      'user123',
      'discord123',
      'testuser',
      'Test Global',
      '1234',
      'avatar.png',
      'test@example.com',
      'Bio',
      false,
      Date.now(),
      Date.now()
    );

    authService.renewAuthentication.mockResolvedValue(mockTokens);
    userRepository.findById.mockResolvedValue(mockUser);

    const result = await useCase.execute(refreshToken);

    expect(authService.renewAuthentication).toHaveBeenCalledWith(refreshToken);
    expect(userRepository.findById).toHaveBeenCalledWith('user123');
    expect(result.tokens).toEqual(mockTokens);
    expect(result.user.id).toBe('user123');
    expect(result.user.username).toBe('testuser');
  });
  it('should throw if authService fails', async () => {
    authService.renewAuthentication.mockRejectedValue(new Error('Invalid token'));

    await expect(useCase.execute('bad-token')).rejects.toThrow('Invalid token');
  });
  it('should throw if user is not found', async () => {
    const refreshToken = 'refresh-token';
    const userId = 'nonexistent-id';

    authService.renewAuthentication.mockResolvedValue({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      userId,
    });

    userRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute(refreshToken)).rejects.toThrow('User not found');
  });
});
