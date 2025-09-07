import { BadRequestException } from '@nestjs/common';
import { RemoveGameFromLibraryUseCase } from '../../../../../../src/modules/user/application/use-cases/remove-game-from-library.use-case';
import { IGameRepository } from '../../../../../../src/modules/game/domain/ports/game.repository.interface';
import { IUserRepository } from '../../../../../../src/modules/user/domain/ports/user.repository.interface';
import { UserException } from '../../../../../../src/modules/user/domain/exceptions/user.exceptions';
import { GameException } from '../../../../../../src/modules/game/domain/exceptions/game.exceptions';
import { EventEmitter2 } from '@nestjs/event-emitter';

describe('RemoveGameFromLibraryUseCase', () => {
  let useCase: RemoveGameFromLibraryUseCase;
  let mockGameRepo: Partial<IGameRepository>;
  let mockUserRepo: Partial<IUserRepository>;
  let mockEventEmitter: Partial<EventEmitter2>;

  beforeEach(() => {
    mockGameRepo = {
      findById: jest.fn(),
      isGameInLibrary: jest.fn(),
      removeGameFromLibrary: jest.fn(),
    };

    mockUserRepo = {
      findById: jest.fn(),
    };

    mockEventEmitter = {
      emit: jest.fn(), // 👈 au minimum
    };

    useCase = new RemoveGameFromLibraryUseCase(
      mockGameRepo as IGameRepository,
      mockUserRepo as IUserRepository,
      mockEventEmitter as EventEmitter2
    );
  });

  it('should throw BadRequestException if userId is invalid', async () => {
    const invalidUserIds = [null, '', '123', 12345, undefined];
    for (const userId of invalidUserIds) {
      await expect(useCase.execute(userId as any, 'validGameId')).rejects.toThrow(
        BadRequestException
      );
    }
  });

  it('should throw BadRequestException if gameId is invalid', async () => {
    const invalidGameIds = [null, '', '123', 12345, undefined];
    for (const gameId of invalidGameIds) {
      await expect(useCase.execute('validUserId', gameId as any)).rejects.toThrow(
        BadRequestException
      );
    }
  });

  it('should throw UserException.notFound if user not found', async () => {
    (mockUserRepo.findById as jest.Mock).mockResolvedValue(null);
    await expect(useCase.execute('validUserId', 'validGameId')).rejects.toThrow(
      UserException.notFound('validUserId')
    );

    expect(mockUserRepo.findById).toHaveBeenCalledWith('validUserId');
  });

  it('should throw GameException.notFound if game not found', async () => {
    (mockUserRepo.findById as jest.Mock).mockResolvedValue({ id: 'validUserId' });
    (mockGameRepo.findById as jest.Mock).mockResolvedValue(null);
    await expect(useCase.execute('validUserId', 'validGameId')).rejects.toThrow(
      GameException.notFound('validGameId')
    );

    expect(mockGameRepo.findById).toHaveBeenCalledWith('validGameId');
  });

  it('should do nothing if game is not in user library', async () => {
    (mockUserRepo.findById as jest.Mock).mockResolvedValue({ id: 'validUserId' });
    (mockGameRepo.findById as jest.Mock).mockResolvedValue({ id: 'validGameId' });
    (mockGameRepo.isGameInLibrary as jest.Mock).mockResolvedValue(false);

    await expect(useCase.execute('validUserId', 'validGameId')).resolves.toBeUndefined();

    expect(mockGameRepo.removeGameFromLibrary).not.toHaveBeenCalled();
  });

  it('should call removeGameFromLibrary if game is in library', async () => {
    (mockUserRepo.findById as jest.Mock).mockResolvedValue({ id: 'validUserId' });
    (mockGameRepo.findById as jest.Mock).mockResolvedValue({ id: 'validGameId' });
    (mockGameRepo.isGameInLibrary as jest.Mock).mockResolvedValue(true);
    (mockGameRepo.removeGameFromLibrary as jest.Mock).mockResolvedValue(undefined);

    await useCase.execute('validUserId', 'validGameId');

    expect(mockGameRepo.removeGameFromLibrary).toHaveBeenCalledWith('validUserId', 'validGameId');
  });

  it('should propagate errors from repositories', async () => {
    const error = new Error('Unexpected error');

    (mockUserRepo.findById as jest.Mock).mockRejectedValue(error);

    await expect(useCase.execute('validUserId', 'validGameId')).rejects.toThrow(error);
  });
});
