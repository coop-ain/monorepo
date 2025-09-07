import { Test } from '@nestjs/testing';
import { AddGameToLibraryUseCase } from '../../../../../../src/modules/user/application/use-cases/add-game-to-library.use-case';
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
import { GameException } from '../../../../../../src/modules/game/domain/exceptions/game.exceptions';
import { BadRequestException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

describe('AddGameToLibraryUseCase', () => {
  let useCase: AddGameToLibraryUseCase;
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

  const mockGame = new Game(
    'game-456',
    987654,
    'Cool Game',
    'cool-game',
    'cover.png',
    'storyline',
    'summary',
    1680000000,
    120,
    85.5,
    500,
    84.3,
    ['Alt Name 1'],
    ['Action', 'RPG'],
    ['PC', 'PS5'],
    ['art1.jpg', 'art2.jpg'],
    Date.now(),
    Date.now()
  );

  beforeEach(async () => {
    mockUserRepository = {
      findById: jest.fn(),
    } as any;

    mockGameRepository = {
      findById: jest.fn(),
      isGameInLibrary: jest.fn(),
      addGameToLibrary: jest.fn(),
    } as any;

    const moduleRef = await Test.createTestingModule({
      providers: [
        AddGameToLibraryUseCase,
        { provide: USER_REPOSITORY, useValue: mockUserRepository },
        { provide: GAME_REPOSITORY, useValue: mockGameRepository },
        { provide: EventEmitter2, useValue: { emit: jest.fn() } },
      ],
    }).compile();

    useCase = moduleRef.get(AddGameToLibraryUseCase);
  });

  it('should add a game to the user library if all conditions are met', async () => {
    mockUserRepository.findById.mockResolvedValueOnce(mockUser);
    mockGameRepository.findById.mockResolvedValueOnce(mockGame);
    mockGameRepository.isGameInLibrary.mockResolvedValueOnce(false);

    await useCase.execute('user-123', 'game-456');

    expect(mockUserRepository.findById).toHaveBeenCalledWith('user-123');
    expect(mockGameRepository.findById).toHaveBeenCalledWith('game-456');
    expect(mockGameRepository.isGameInLibrary).toHaveBeenCalledWith('user-123', 'game-456');
    expect(mockGameRepository.addGameToLibrary).toHaveBeenCalledWith('user-123', 'game-456');
  });

  it('should skip adding if game already exists in the user library', async () => {
    mockUserRepository.findById.mockResolvedValueOnce(mockUser);
    mockGameRepository.findById.mockResolvedValueOnce(mockGame);
    mockGameRepository.isGameInLibrary.mockResolvedValueOnce(true);

    await useCase.execute('user-123', 'game-456');

    expect(mockGameRepository.addGameToLibrary).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException for invalid userId', async () => {
    await expect(useCase.execute('', 'game-456')).rejects.toThrow(
      new BadRequestException('Invalid user ID')
    );

    await expect(useCase.execute('123', 'game-456')).rejects.toThrow(
      new BadRequestException('Invalid user ID')
    );
  });

  it('should throw BadRequestException for invalid gameId', async () => {
    await expect(useCase.execute('user-123', '')).rejects.toThrow(
      new BadRequestException('Invalid game ID')
    );

    await expect(useCase.execute('user-123', 'xyz')).rejects.toThrow(
      new BadRequestException('Invalid game ID')
    );
  });

  it('should throw UserException.notFound if user does not exist', async () => {
    mockUserRepository.findById.mockResolvedValueOnce(null);

    await expect(useCase.execute('user-404', 'game-456')).rejects.toThrow(
      UserException.notFound('user-404')
    );
  });

  it('should throw GameException.notFound if game does not exist', async () => {
    mockUserRepository.findById.mockResolvedValueOnce(mockUser);
    mockGameRepository.findById.mockResolvedValueOnce(null);

    await expect(useCase.execute('user-123', 'game-404')).rejects.toThrow(
      GameException.notFound('game-404')
    );
  });
});
