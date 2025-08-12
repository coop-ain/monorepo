import { GameLightDto } from '../../../../../../src/modules/game/application/dtos/game-light.dto';
import { Game } from '../../../../../../src/modules/game/domain/entities/game.entity';
import { PrismaLibrary } from '../../../../../../src/modules/user/infrastructure/persistance/postgres/repositories/library-query.repository';
import { Decimal } from '@prisma/client/runtime/edge';

describe('GameLightDto', () => {
  const mockGame: Game = {
    id: 'test-id',
    igdbId: 1942,
    name: 'The Witcher 3: Wild Hunt',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_original/co1r6x.jpg',
  } as Game;

  const mockPrismaLibrary: PrismaLibrary = {
    userId: 'user-123',
    gameId: 'test-id',
    addedAt: Math.floor(Date.now() / 1000),
    game: {
      id: 'test-id',
      igdbId: 1942,
      name: 'The Witcher 3: Wild Hunt',
      slug: 'the-witcher-3-wild-hunt',
      storyline: 'storyline',
      summary: 'summary',
      hypes: null,
      totalRating: 85,
      totalRatingCount: 500,
      alternativeNames: [],
      coverUrl: 'https://images.igdb.com/igdb/image/upload/t_original/co1r6x.jpg',
      createdAt: Math.floor(Date.now() / 1000),
      updatedAt: Math.floor(Date.now() / 1000),
      firstReleaseDate: Math.floor(Date.now() / 1000),
      genres: [],
      platforms: [],
      artworkUrls: [],
      weightedScore: Decimal(0.0),
      _count: {
        announcements: 5,
      },
    },
  };

  describe('fromEntity', () => {
    it('should convert Game entity to GameLightDto', () => {
      const result = GameLightDto.fromEntity(mockGame);

      expect(result).toEqual({
        id: 'test-id',
        igdbId: 1942,
        name: 'The Witcher 3: Wild Hunt',
        coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1r6x.jpg',
        isInUserLibrary: undefined,
        nbActiveAnnouncements: 0,
      });
    });

    it('should include isInUserLibrary when provided', () => {
      const result = GameLightDto.fromEntity(mockGame, true);
      expect(result.isInUserLibrary).toBe(true);
    });
  });

  describe('fromEntities', () => {
    it('should convert array of Game entities', () => {
      const result = GameLightDto.fromEntities([mockGame]);

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('test-id');
    });

    it('should return empty array for empty input', () => {
      expect(GameLightDto.fromEntities([])).toEqual([]);
    });
  });

  describe('fromPrismaLibrary', () => {
    it('should convert PrismaLibrary with matching callerId', () => {
      const result = GameLightDto.fromPrismaLibrary(mockPrismaLibrary, 'user-123');

      expect(result.isInUserLibrary).toBe(true);
      expect(result.nbActiveAnnouncements).toBe(5);
    });

    it('should set isInUserLibrary to false when callerId does not match', () => {
      const result = GameLightDto.fromPrismaLibrary(mockPrismaLibrary, 'different-user');
      expect(result.isInUserLibrary).toBe(false);
    });

    it('should set isInUserLibrary to false when no callerId provided', () => {
      const result = GameLightDto.fromPrismaLibrary(mockPrismaLibrary);
      expect(result.isInUserLibrary).toBe(false);
    });
  });

  describe('optimizeCoverUrl', () => {
    it('should replace t_original with t_cover_big', () => {
      const result = GameLightDto.optimizeCoverUrl(mockGame.coverUrl);
      expect(result).toBe('https://images.igdb.com/igdb/image/upload/t_cover_big/co1r6x.jpg');
    });

    it('should return empty string for falsy values', () => {
      expect(GameLightDto.optimizeCoverUrl(null)).toBe('');
      expect(GameLightDto.optimizeCoverUrl(undefined)).toBe('');
      expect(GameLightDto.optimizeCoverUrl('')).toBe('');
    });

    it('should return original URL if t_original not found', () => {
      const url = 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1r6x.jpg';
      expect(GameLightDto.optimizeCoverUrl(url)).toBe(url);
    });
  });
});
