import { BadRequestException } from '@nestjs/common';
import { ShowGameDetailsUseCase } from '../../../../../../src/modules/game/application/use-cases/show-game-details.use-case';
import { GameException } from '../../../../../../src/modules/game/domain/exceptions/game.exceptions';
import { GameDto } from '../../../../../../src/modules/game/application/dtos/game.dto';

describe('ShowGameDetailsUseCase', () => {
  let useCase: ShowGameDetailsUseCase;
  const mockGameRepository = {
    findByIgdbId: jest.fn(),
    isGameInLibrary: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new ShowGameDetailsUseCase(mockGameRepository as any);
  });

  it('should throw BadRequestException if igdbId is invalid', async () => {
    await expect(useCase.execute(-1)).rejects.toThrow(BadRequestException);
    await expect(useCase.execute(0)).rejects.toThrow(BadRequestException);
    await expect(useCase.execute(1.5)).rejects.toThrow(BadRequestException);
    await expect(useCase.execute(1e10)).rejects.toThrow(BadRequestException);
  });

  it('should throw GameException.notFound if game not found', async () => {
    mockGameRepository.findByIgdbId.mockResolvedValue(null);

    await expect(useCase.execute(123)).rejects.toThrow(GameException.notFound(123));
  });

  it('should return GameDto without isInUserLibrary if no user', async () => {
    const fakeGameEntity = { id: 'game-1', igdbId: 123, name: 'Game 1' };
    mockGameRepository.findByIgdbId.mockResolvedValue(fakeGameEntity);

    jest.spyOn(GameDto, 'fromEntity').mockReturnValue({ id: 'game-1', name: 'Game 1' } as any);

    const result = await useCase.execute(123);

    expect(mockGameRepository.findByIgdbId).toHaveBeenCalledWith(123);
    expect(result).toEqual({ id: 'game-1', name: 'Game 1' });
  });

  it('should return GameDto with isInUserLibrary if user is provided', async () => {
    const fakeGameEntity = { id: 'game-1', igdbId: 123, name: 'Game 1' };
    const fakeUser = { id: 'user-1' };
    mockGameRepository.findByIgdbId.mockResolvedValue(fakeGameEntity);
    mockGameRepository.isGameInLibrary.mockResolvedValue(true);

    jest.spyOn(GameDto, 'fromEntity').mockImplementation((game, isInLibrary) => ({
      id: game.id,
      igdbId: 583,
      name: game.name,
      isInUserLibrary: isInLibrary,
    }));

    const result = await useCase.execute(123, fakeUser as any);

    expect(mockGameRepository.findByIgdbId).toHaveBeenCalledWith(123);
    expect(mockGameRepository.isGameInLibrary).toHaveBeenCalledWith('user-1', 'game-1');
    expect(result).toEqual({
      id: 'game-1',
      igdbId: 583,
      name: 'Game 1',
      isInUserLibrary: true,
    });
  });
});
