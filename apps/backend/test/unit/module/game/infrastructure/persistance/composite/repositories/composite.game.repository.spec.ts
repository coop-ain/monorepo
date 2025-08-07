// MOCK EN PREMIER - avant tous les imports
jest.mock(
  '../../../../../../../../src/modules/game/infrastructure/persistance/database/postgres/repositories/game.repository',
  () => ({
    PrismaGameRepository: jest.fn().mockImplementation(() => ({
      search: jest.fn(),
      findByIgdbId: jest.fn(),
      save: jest.fn(),
      findById: jest.fn(),
      delete: jest.fn(),
    })),
  })
);
import { Test, TestingModule } from '@nestjs/testing';
import { CompositeGameRepository } from '../../../../../../../../src/modules/game/infrastructure/persistance/composite/repositories/composite.game.repository';
import { IGDBService } from '../../../../../../../../src/modules/game/infrastructure/external/igdb/igdb.service';
import { GameSearchDto } from '../../../../../../../../src/modules/game/application/dtos/game-search.dto';
import { GameLightDto } from '../../../../../../../../src/modules/game/application/dtos/game-light.dto';
import { Game } from '../../../../../../../../src/modules/game/domain/entities/game.entity';
import { PrismaGameRepository } from '../../../../../../../../src/modules/game/infrastructure/persistance/database/postgres/repositories/game.repository';

describe('CompositeGameRepository', () => {
  let repository: CompositeGameRepository;
  let mockPrismaRepository: jest.Mocked<PrismaGameRepository>;
  let mockIgdbService: jest.Mocked<IGDBService>;

  beforeEach(async () => {
    mockPrismaRepository = {
      search: jest.fn(),
      findByIgdbId: jest.fn(),
      save: jest.fn(),
    } as any;

    mockIgdbService = {
      searchGames: jest.fn(),
      getGameById: jest.fn(),
      addImagesUrlToGames: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompositeGameRepository,
        { provide: PrismaGameRepository, useValue: mockPrismaRepository },
        { provide: IGDBService, useValue: mockIgdbService },
      ],
    }).compile();

    repository = module.get<CompositeGameRepository>(CompositeGameRepository);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('search', () => {
    const searchQuery = createGameSearchDto('minecraft', 20, 0);

    it('should fallback to IGDB when postgres has insufficient results', async () => {
      const postgresResult = {
        total: 0,
        data: [],
        page: 1,
        limit: 20,
        offset: 0,
        totalPages: 0,
        hasMore: false,
      };
      mockPrismaRepository.search.mockResolvedValue(postgresResult);

      const igdbResult = {
        total: 1,
        data: [createMockIGDBGame()],
        page: 1,
        limit: 20,
        offset: 0,
        totalPages: 1,
        hasMore: false,
      };
      mockIgdbService.searchGames.mockResolvedValue(igdbResult);

      const savedGame = createMockGame();
      mockPrismaRepository.save.mockResolvedValue(savedGame);

      await repository.search(searchQuery);

      expect(mockPrismaRepository.search).toHaveBeenCalledWith(searchQuery);
      expect(mockIgdbService.searchGames).toHaveBeenCalledWith({
        search: 'minecraft',
        limit: 20,
        offset: 0,
      });
      expect(mockPrismaRepository.save).toHaveBeenCalled();
    });

    it('should use postgres results when sufficient', async () => {
      const postgresResult = {
        total: 25,
        data: Array(20).fill(createMockGameLightDto()),
        page: 1,
        limit: 20,
        offset: 0,
        totalPages: 2,
        hasMore: true,
      };
      mockPrismaRepository.search.mockResolvedValue(postgresResult);

      const result = await repository.search(searchQuery);

      expect(result).toEqual(postgresResult);
      expect(mockPrismaRepository.search).toHaveBeenCalledWith(searchQuery);
      expect(mockIgdbService.searchGames).not.toHaveBeenCalled();
    });

    it('should build cache key correctly with IGDB fallback', async () => {
      const queryWithSpaces = createGameSearchDto('the witcher 3', 10, 30);

      mockPrismaRepository.search.mockResolvedValue({
        total: 0,
        data: [],
        page: 4,
        limit: 10,
        offset: 30,
        totalPages: 0,
        hasMore: false,
      });

      const igdbResult = {
        total: 1,
        data: [createMockIGDBGame()],
        page: 4,
        limit: 10,
        offset: 30,
        totalPages: 1,
        hasMore: false,
      };
      mockIgdbService.searchGames.mockResolvedValue(igdbResult);

      mockPrismaRepository.save.mockResolvedValue(createMockGame());

      await repository.search(queryWithSpaces);

      expect(mockIgdbService.searchGames).toHaveBeenCalledWith({
        search: 'the witcher 3',
        limit: 10,
        offset: 30,
      });
    });
  });

  describe('findByIgdbId', () => {
    const igdbId = 1942;

    it('should return game from postgres if found', async () => {
      const mockGame = createMockGame();
      mockPrismaRepository.findByIgdbId.mockResolvedValue(mockGame);

      const result = await repository.findByIgdbId(igdbId);

      expect(result).toEqual(mockGame);
      expect(mockPrismaRepository.findByIgdbId).toHaveBeenCalledWith(igdbId);
      expect(mockIgdbService.getGameById).not.toHaveBeenCalled();
    });

    it('should fetch from IGDB and save when not in postgres', async () => {
      mockPrismaRepository.findByIgdbId.mockResolvedValue(null);

      const igdbGame = createMockIGDBGame();
      mockIgdbService.getGameById.mockResolvedValue(igdbGame);

      const savedGame = createMockGame();
      mockPrismaRepository.save.mockResolvedValue(savedGame);

      const result = await repository.findByIgdbId(igdbId);

      expect(mockPrismaRepository.findByIgdbId).toHaveBeenCalledWith(igdbId);
      expect(mockIgdbService.getGameById).toHaveBeenCalledWith(igdbId);
      expect(mockPrismaRepository.save).toHaveBeenCalled();
      expect(result).toEqual(savedGame);
    });

    it('should return null when IGDB has no data', async () => {
      mockPrismaRepository.findByIgdbId.mockResolvedValue(null);
      mockIgdbService.getGameById.mockResolvedValue(null);

      const result = await repository.findByIgdbId(igdbId);

      expect(result).toBeNull();
      expect(mockPrismaRepository.save).not.toHaveBeenCalled();
    });
  });
  describe('addGameToLibrary', () => {
    it('should call postgres.addGameToLibrary with userId and gameId', async () => {
      const userId = 'user1';
      const gameId = 'game1';
      mockPrismaRepository.addGameToLibrary = jest.fn().mockResolvedValue(undefined);

      await repository.addGameToLibrary(userId, gameId);

      expect(mockPrismaRepository.addGameToLibrary).toHaveBeenCalledWith(userId, gameId);
    });
  });

  describe('removeGameFromLibrary', () => {
    it('should call postgres.removeGameFromLibrary with userId and gameId', async () => {
      const userId = 'user2';
      const gameId = 'game2';
      mockPrismaRepository.removeGameFromLibrary = jest.fn().mockResolvedValue(undefined);

      await repository.removeGameFromLibrary(userId, gameId);

      expect(mockPrismaRepository.removeGameFromLibrary).toHaveBeenCalledWith(userId, gameId);
    });
  });

  describe('isGameInLibrary', () => {
    it('should return true/false from postgres.isGameInLibrary', async () => {
      const userId = 'user3';
      const gameId = 'game3';
      mockPrismaRepository.isGameInLibrary = jest.fn().mockResolvedValue(true);

      const result = await repository.isGameInLibrary(userId, gameId);

      expect(result).toBe(true);
      expect(mockPrismaRepository.isGameInLibrary).toHaveBeenCalledWith(userId, gameId);
    });
  });

  describe('getLibraryGames', () => {
    it('should return paginated games from postgres.getLibraryGames', async () => {
      const userId = 'user4';
      const options = { limit: 10, offset: 0 };
      const mockPaginated = {
        total: 1,
        data: [createMockGame()],
        page: 1,
        limit: 10,
        offset: 0,
        totalPages: 1,
        hasMore: false,
      };
      mockPrismaRepository.getLibraryGames = jest.fn().mockResolvedValue(mockPaginated);

      const result = await repository.getLibraryGames(userId, options);

      expect(result).toEqual(mockPaginated);
      expect(mockPrismaRepository.getLibraryGames).toHaveBeenCalledWith(userId, options);
    });
  });

  describe('findUserGamesByGameIds', () => {
    it('should return gameIds from postgres.findUserGamesByGameIds', async () => {
      const userId = 'user5';
      const gameIds = ['game1', 'game2'];
      const mockResult = ['game1'];
      mockPrismaRepository.findUserGamesByGameIds = jest.fn().mockResolvedValue(mockResult);

      const result = await repository.findUserGamesByGameIds(userId, gameIds);

      expect(result).toEqual(mockResult);
      expect(mockPrismaRepository.findUserGamesByGameIds).toHaveBeenCalledWith(userId, gameIds);
    });
  });
});

function createGameSearchDto(search = '', limit = 20, offset = 0): GameSearchDto {
  return {
    search,
    limit,
    offset,
  } as GameSearchDto;
}

function createMockGameLightDto(): GameLightDto {
  return GameLightDto.fromEntity(createMockGame());
}

function createMockGame(): Game {
  return new Game(
    'cm1abc123',
    1942,
    'The Witcher 3: Wild Hunt',
    'the-witcher-3-wild-hunt',
    'https://images.igdb.com/igdb/image/upload/t_cover_big/co1r6x.jpg',
    'Epic storyline...',
    'Open world RPG...',
    1431648000, // timestamp
    150,
    92.5,
    1250,
    null,
    ['witcher 3', 'tw3'],
    ['role-playing-rpg', 'adventure'],
    ['pc', 'playstation-4', 'xbox-one'],
    ['https://images.igdb.com/igdb/image/upload/t_1080p/ar1abc.jpg'],
    1431648000,
    1431648000
  );
}

function createMockIGDBGame() {
  return {
    id: 1942,
    name: 'The Witcher 3: Wild Hunt',
    slug: 'the-witcher-3-wild-hunt',
    storyline: 'Epic storyline...',
    summary: 'Open world RPG...',
    first_release_date: 1431648000,
    hypes: 150,
    total_rating: 92.5,
    total_rating_count: 1250,
    alternative_names: [{ name: 'Witcher 3' }, { name: 'TW3' }],
    genres: [
      { id: 12, slug: 'role-playing-rpg', name: 'Role-playing (RPG)' },
      { id: 31, slug: 'adventure', name: 'Adventure' },
    ],
    platforms: [
      { id: 6, slug: 'pc', name: 'PC (Microsoft Windows)' },
      { id: 48, slug: 'playstation-4', name: 'PlayStation 4' },
    ],
    cover: {
      id: 12345,
      image_id: 12345,
      url: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1r6x.jpg',
    },
    artworks: [
      {
        id: 67890,
        image_id: 67890,
        url: 'https://images.igdb.com/igdb/image/upload/t_1080p/ar1abc.jpg',
        artwork_type: 2,
      },
    ],
    created_at: 1431648000,
    updated_at: 1431648000,
  };
}
