import { Test } from '@nestjs/testing';
import { GetMyLibraryUseCase } from '../../../../../../src/modules/user/application/use-cases/get-my-library.use-case';
import {
  GAME_REPOSITORY,
  IGameRepository,
} from '../../../../../../src/modules/game/domain/ports/game.repository.interface';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../../../../../../src/modules/user/domain/ports/user.repository.interface';
import { User } from '../../../../../../src/modules/user/domain/entities/user.entity';
import { Game } from '../../../../../../src/modules/game/domain/entities/game.entity';
import { UserException } from '../../../../../../src/modules/user/domain/exceptions/user.exceptions';
import { BadRequestException } from '@nestjs/common';
import { GameLightDto } from '../../../../../../src/modules/game/application/dtos/game-light.dto';

describe('GetMyLibraryUseCase', () => {
  let useCase: GetMyLibraryUseCase;
  let mockUserRepository: jest.Mocked<IUserRepository>;
  let mockGameRepository: jest.Mocked<IGameRepository>;

  const mockUser = new User(
    'user-123',
    'discord-123',
    'TestUser',
    'GlobalName',
    '1234',
    'avatar-url',
    'user@example.com',
    'Short description',
    true,
    Date.now(),
    Date.now()
  );

  const mockGames: Game[] = [
    new Game(
      'game-1',
      111,
      'Game One',
      'game-one',
      'cover1.png',
      'storyline',
      'summary',
      1234567890,
      50,
      82.3,
      200,
      0.823,
      ['Alt1'],
      ['RPG'],
      ['PC'],
      ['art1.png'],
      Date.now(),
      Date.now()
    ),
  ];

  beforeEach(async () => {
    mockUserRepository = {
      findById: jest.fn(),
    } as any;

    mockGameRepository = {
      getLibraryGames: jest.fn(),
    } as any;

    const moduleRef = await Test.createTestingModule({
      providers: [
        GetMyLibraryUseCase,
        { provide: USER_REPOSITORY, useValue: mockUserRepository },
        { provide: GAME_REPOSITORY, useValue: mockGameRepository },
      ],
    }).compile();

    useCase = moduleRef.get(GetMyLibraryUseCase);
  });

  it('should return mapped games from user library', async () => {
    const options = { limit: 10, offset: 0 };

    const mockPaginatedResult = {
      total: 1,
      data: mockGames,
      page: 1,
      limit: options.limit,
      offset: options.offset,
      totalPages: 1,
      hasMore: false,
    };

    mockUserRepository.findById.mockResolvedValueOnce(mockUser);
    mockGameRepository.getLibraryGames.mockResolvedValueOnce(mockPaginatedResult);

    const spy = jest.spyOn(GameLightDto, 'fromEntity').mockImplementation(game => ({
      id: game.id,
      igdbId: 588,
      name: game.name,
      coverUrl: game.coverUrl,
    }));

    const result = await useCase.execute('user-123', options);

    expect(mockUserRepository.findById).toHaveBeenCalledWith('user-123');
    expect(mockGameRepository.getLibraryGames).toHaveBeenCalledWith('user-123', options);
    expect(result).toEqual({
      ...mockPaginatedResult,
      data: mockGames.map(game => ({
        id: game.id,
        igdbId: 588,
        name: game.name,
        coverUrl: game.coverUrl,
      })),
    });

    spy.mockRestore();
  });

  it('should throw BadRequestException for invalid user ID', async () => {
    await expect(useCase.execute('', { limit: 10, offset: 0 })).rejects.toThrow(
      new BadRequestException('Invalid user ID')
    );

    await expect(useCase.execute('123', { limit: 10, offset: 0 })).rejects.toThrow(
      new BadRequestException('Invalid user ID')
    );
  });

  it('should throw UserException.notFound if user does not exist', async () => {
    mockUserRepository.findById.mockResolvedValueOnce(null);

    await expect(useCase.execute('user-404', { limit: 10, offset: 0 })).rejects.toThrow(
      UserException.notFound('user-404')
    );
  });
});
