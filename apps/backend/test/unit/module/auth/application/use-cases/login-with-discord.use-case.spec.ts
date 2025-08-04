import { LoginWithDiscordUseCase } from '../../../../../../src/modules/auth/application/use-cases/login-with-discord.use-case';
import { AuthCache } from '../../../../../../src/modules/auth/infrastructure/persistance/redis/repositories/auth.cache';
import { IUserRepository } from '../../../../../../src/modules/user/domain/ports/user.repository.interface';
import { IAuthService } from '../../../../../../src/modules/auth/domain/ports/auth.service.interface';
import { DiscordUserDto } from '../../../../../../src/modules/auth/application/dtos/discord-user.dto';
import { User } from '../../../../../../src/modules/user/domain/entities/user.entity';
import { TokensDto } from '../../../../../../src/modules/auth/application/dtos/tokens.dto';
import { UserException } from '../../../../../../src/modules/user/domain/exceptions/user.exceptions';

describe('LoginWithDiscordUseCase', () => {
  let useCase: LoginWithDiscordUseCase;
  let userRepository: jest.Mocked<IUserRepository>;
  let authService: jest.Mocked<IAuthService>;
  let cache: jest.Mocked<AuthCache>;

  const discordUser: DiscordUserDto = {
    discordId: '123456',
    username: 'testuser',
    globalName: 'Test User',
    discriminator: '1234',
    avatar: 'avatar.png',
    email: 'test@example.com',
  };

  const mockUser = new User(
    'user-1',
    discordUser.discordId,
    discordUser.username,
    discordUser.globalName ?? null,
    discordUser.discriminator ?? null,
    discordUser.avatar ?? null,
    discordUser.email ?? null,
    '',
    false,
    Date.now(),
    Date.now()
  );

  beforeEach(() => {
    userRepository = {
      findByDiscordId: jest.fn(),
      findByEmail: jest.fn(),
      create: jest.fn(),
    } as any;

    authService = {
      authenticateUser: jest.fn(),
    } as any;

    cache = {
      saveRefreshToken: jest.fn(),
    } as any;

    useCase = new LoginWithDiscordUseCase(userRepository, authService, cache);
  });

  it('should return tokens for an existing user', async () => {
    userRepository.findByDiscordId.mockResolvedValue(mockUser);

    const tokens: TokensDto = {
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      userId: mockUser.id,
    };
    authService.authenticateUser.mockResolvedValue(tokens);

    const result = await useCase.execute(discordUser);

    expect(result).toEqual(tokens);
    expect(authService.authenticateUser).toHaveBeenCalledWith(
      mockUser.id,
      mockUser.username,
      mockUser.email
    );
    expect(cache.saveRefreshToken).toHaveBeenCalledWith(tokens.refreshToken, {
      sub: mockUser.id,
      email: mockUser.email,
      username: mockUser.username,
    });
  });

  it('should throw if email already exists', async () => {
    userRepository.findByDiscordId.mockResolvedValue(null);
    userRepository.findByEmail.mockResolvedValue(mockUser);

    await expect(useCase.execute(discordUser)).rejects.toThrow(
      UserException.alreadyExists(discordUser.email!)
    );
  });

  it('should create a new user and return tokens', async () => {
    userRepository.findByDiscordId.mockResolvedValue(null);
    userRepository.findByEmail.mockResolvedValue(null);

    const createdUser = mockUser;

    jest.spyOn(User, 'createFromDiscordAuth').mockReturnValue(createdUser);
    userRepository.create.mockResolvedValue(createdUser);

    const tokens: TokensDto = {
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      userId: createdUser.id,
    };

    authService.authenticateUser.mockResolvedValue(tokens);

    const result = await useCase.execute(discordUser);

    expect(userRepository.create).toHaveBeenCalledWith(expect.any(User));
    expect(result).toEqual(tokens);
  });
});
