import { Test } from '@nestjs/testing';
import { GameCache } from '../../../../../../../../../src/modules/game/infrastructure/persistance/cache/redis/repositories/game.cache';
import { RedisConfigurationService } from '../../../../../../../../../src/shared/infrastructure/database/redis/redis.configuration.service';
import { GameSearchDto } from '../../../../../../../../../src/modules/game/application/dtos/game-search.dto';
import { GameLightDto } from '../../../../../../../../../src/modules/game/application/dtos/game-light.dto';
import { CACHE_TTL } from '../../../../../../../../../src/shared/config/cache.config';
import { PaginationResponseDto } from '../../../../../../../../../src/shared/application/dto/pagination-response.dto';
import { Logger } from '@nestjs/common';

describe('GameCache', () => {
  let gameCache: GameCache;
  let mockRedis: jest.Mocked<RedisConfigurationService>;
  let loggerErrorSpy: jest.SpyInstance;

  const mockSearchDto: GameSearchDto = {
    search: 'Elden Ring',
    limit: 10,
    offset: 20,
  } as GameSearchDto;

  const mockPaginationResponse: PaginationResponseDto<GameLightDto> = {
    total: 1,
    data: [
      {
        id: 'game-1',
        igdbId: 569,
        name: 'Elden Ring',
        coverUrl: 'cover.png',
        nbActiveAnnouncements: 0,
      },
    ],
    page: 1,
    limit: 10,
    offset: 20,
    totalPages: 1,
    hasMore: false,
  };

  beforeEach(async () => {
    mockRedis = {
      set: jest.fn(),
      get: jest.fn(),
      expire: jest.fn(),
    } as any;

    loggerErrorSpy = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => {});

    const moduleRef = await Test.createTestingModule({
      providers: [GameCache, { provide: RedisConfigurationService, useValue: mockRedis }],
    }).compile();

    gameCache = moduleRef.get(GameCache);
  });

  afterEach(() => {
    loggerErrorSpy.mockRestore();
  });

  describe('setGameSearch', () => {
    it('should call redis.set with the correct key and value', async () => {
      await gameCache.setGameSearch(mockSearchDto, mockPaginationResponse);

      const expectedKey = 'game:search:search:elden_ring:limit10:offset20';
      expect(mockRedis.set).toHaveBeenCalledWith(
        expectedKey,
        JSON.stringify(mockPaginationResponse),
        CACHE_TTL.NEW
      );
    });

    it('should log error if redis.set throws', async () => {
      const error = new Error('Redis failed');
      mockRedis.set.mockRejectedValueOnce(error);

      await gameCache.setGameSearch(mockSearchDto, mockPaginationResponse);

      expect(mockRedis.set).toHaveBeenCalled();
      expect(loggerErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Erreur lors de la sauvegarde de la recherche'),
        error
      );
    });
  });

  describe('getGameSearch', () => {
    it('should return null if request is null', async () => {
      const result = await gameCache.getGameSearch(null as any);
      expect(result).toBeNull();
    });

    it('should return null if nothing in cache', async () => {
      mockRedis.get.mockResolvedValueOnce(null);

      const result = await gameCache.getGameSearch(mockSearchDto);

      expect(result).toBeNull();
      expect(mockRedis.get).toHaveBeenCalled();
    });

    it('should return parsed result and refresh TTL if cache hit', async () => {
      const cachedValue = JSON.stringify(mockPaginationResponse);
      mockRedis.get.mockResolvedValueOnce(cachedValue);

      const result = await gameCache.getGameSearch(mockSearchDto);

      expect(result).toEqual(mockPaginationResponse);
      expect(mockRedis.expire).toHaveBeenCalledWith(
        'game:search:search:elden_ring:limit10:offset20',
        CACHE_TTL.REFRESH
      );
    });
  });

  describe('buildSearchGameCacheKey', () => {
    it('should normalize search and handle default limit/offset', async () => {
      const query = {
        search: '  Baldur Gate 3 ',
        limit: undefined,
        offset: undefined,
      } as GameSearchDto;

      const key = (gameCache as any).buildSearchGameCacheKey(query);
      expect(key).toBe('search:baldur_gate_3:limit20:offset0');
    });

    it('should work with empty search string', () => {
      const query = {
        search: '',
        limit: 5,
        offset: 10,
      } as GameSearchDto;

      const key = (gameCache as any).buildSearchGameCacheKey(query);
      expect(key).toBe('search::limit5:offset10');
    });
  });
});
