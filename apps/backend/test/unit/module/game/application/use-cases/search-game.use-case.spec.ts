import { Test, TestingModule } from '@nestjs/testing';
import { SearchGameUseCase } from '../../../../../../src/modules/game/application/use-cases/search-game.use-case';
import {
  GAME_REPOSITORY,
  IGameRepository,
} from '../../../../../../src/modules/game/domain/ports/game.repository.interface';
import { GameCache } from '../../../../../../src/modules/game/infrastructure/persistance/cache/redis/repositories/game.cache';
import { GameSearchDto } from '../../../../../../src/modules/game/application/dtos/game-search.dto';
import { GameLightDto } from '../../../../../../src/modules/game/application/dtos/game-light.dto';
import { Game } from '../../../../../../src/modules/game/domain/entities/game.entity';
import { GameException } from '../../../../../../src/modules/game/domain/exceptions/game.exceptions';

describe('SearchGameUseCase', () => {
  let useCase: SearchGameUseCase;
  let mockGameRepository: jest.Mocked<IGameRepository>;
  let mockGameCache: jest.Mocked<GameCache>;

  const mockRequest: GameSearchDto = { search: 'minecraft', limit: 10, offset: 0 };
  const mockUser = { id: 'user123' };

  const mockGame1: Game = {
    id: 'game1',
    igdbId: 1,
    name: 'Minecraft',
    coverUrl: 'url_original',
    slug: 'minecraft',
    alternativeNames: [],
    genres: [],
    platforms: [],
    artworkUrls: [],
  };

  const mockGame2: Game = {
    id: 'game2',
    igdbId: 2,
    name: 'Minecraft 2',
    coverUrl: null,
    slug: 'minecraft-2',
    alternativeNames: [],
    genres: [],
    platforms: [],
    artworkUrls: [],
  };

  const gamesFromRepo = {
    total: 2,
    limit: 10,
    offset: 0,
    data: [mockGame1, mockGame2],
    page: 1,
    hasMore: false,
    totalPages: 1,
  };

  const gamesLightDto = [
    {
      id: 'game1',
      igdbId: 1,
      name: 'Minecraft',
      coverUrl: 'url_original',
      isInUserLibrary: false,
      nbActiveAnnouncements: 0,
    },
    {
      id: 'game2',
      igdbId: 2,
      name: 'Minecraft 2',
      coverUrl: '',
      isInUserLibrary: false,
      nbActiveAnnouncements: 0,
    },
  ];

  beforeEach(async () => {
    mockGameRepository = {
      search: jest.fn(),
      findUserGamesByGameIds: jest.fn(),
    } as any;

    mockGameCache = {
      getGameSearch: jest.fn(),
      setGameSearch: jest.fn(),
    } as any;

    jest.spyOn(GameLightDto, 'fromEntities').mockImplementation(games =>
      games.map(game => ({
        id: game.id,
        igdbId: game.igdbId,
        name: game.name,
        coverUrl: game.coverUrl ? game.coverUrl.replace('url_original', 'url_cover_big') : '',
        nbActiveAnnouncements: 0,
      }))
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SearchGameUseCase,
        { provide: GAME_REPOSITORY, useValue: mockGameRepository },
        { provide: GameCache, useValue: mockGameCache },
      ],
    }).compile();

    useCase = module.get(SearchGameUseCase);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('should return cached result if present', async () => {
    mockGameCache.getGameSearch.mockResolvedValue({
      total: 2,
      page: 1,
      hasMore: false,
      limit: 10,
      offset: 0,
      data: gamesLightDto,
      totalPages: 1,
    });

    const result = await useCase.execute(mockRequest, mockUser);

    expect(mockGameCache.getGameSearch).toHaveBeenCalledWith(mockRequest);
    expect(mockGameRepository.search).not.toHaveBeenCalled();
    expect(result.data).toEqual([
      { ...gamesLightDto[0], isInUserLibrary: false },
      { ...gamesLightDto[1], isInUserLibrary: false },
    ]);
  });

  it('should call repository and cache when no cache found', async () => {
    mockGameCache.getGameSearch.mockResolvedValue(null);
    mockGameRepository.search.mockResolvedValue(gamesFromRepo);
    mockGameCache.setGameSearch.mockResolvedValue(undefined);

    const result = await useCase.execute(mockRequest);

    expect(mockGameCache.getGameSearch).toHaveBeenCalledWith(mockRequest);
    expect(mockGameRepository.search).toHaveBeenCalledWith(mockRequest);
    expect(mockGameCache.setGameSearch).toHaveBeenCalled();

    expect(result.data).toHaveLength(2);
    expect(result.data[0].coverUrl).toBe('url_cover_big');
    expect(result.data[1].coverUrl).toBe('');
  });

  it('should enrich with isInUserLibrary if user provided', async () => {
    mockGameCache.getGameSearch.mockResolvedValue(null);
    mockGameRepository.search.mockResolvedValue(gamesFromRepo);
    mockGameRepository.findUserGamesByGameIds.mockResolvedValue(['game2']);
    mockGameCache.setGameSearch.mockResolvedValue(undefined);

    const result = await useCase.execute(mockRequest, mockUser);

    expect(mockGameRepository.findUserGamesByGameIds).toHaveBeenCalledWith(mockUser.id, [
      'game1',
      'game2',
    ]);
    expect(result.data.find(g => g.id === 'game1')?.isInUserLibrary).toBe(false);
    expect(result.data.find(g => g.id === 'game2')?.isInUserLibrary).toBe(true);
  });

  it('should return un-enriched results if no user', async () => {
    mockGameCache.getGameSearch.mockResolvedValue(null);
    mockGameRepository.search.mockResolvedValue(gamesFromRepo);
    mockGameCache.setGameSearch.mockResolvedValue(undefined);

    const result = await useCase.execute(mockRequest);

    expect(mockGameRepository.findUserGamesByGameIds).not.toHaveBeenCalled();
    expect(result.data.every(g => g.isInUserLibrary === undefined)).toBe(true);
  });

  it('should throw if request is undefined', async () => {
    await expect(useCase.execute(undefined as any)).rejects.toThrow(
      GameException.invalidSearchRequest()
    );
    await expect(useCase.execute(undefined as any)).rejects.toMatchObject({
      code: 'INVALID_SEARCH_REQUEST',
      message: 'Search request cannot be undefined',
    });
  });
});
