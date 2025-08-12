import { IGDBService } from '../../../../../../../src/modules/game/infrastructure/external/igdb/igdb.service';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { of } from 'rxjs';

describe('IGDBService', () => {
  let service: IGDBService;
  let mockHttpService: jest.Mocked<HttpService>;
  let mockConfigService: jest.Mocked<ConfigService>;

  beforeEach(() => {
    mockHttpService = {
      post: jest.fn(),
    } as any;

    mockConfigService = {
      get: jest.fn(),
    } as any;

    mockConfigService.get.mockImplementation((key: string) => {
      const config = {
        IGDB_BASE_URL: 'https://api.igdb.com/v4',
        IGDB_CLIENT_ID: 'test-client-id',
        IGDB_CLIENT_SECRET: 'test-client-secret',
        IGDB_ACCESS_TOKEN: 'test-token',
        IGDB_TOKEN_EXPIRES_AT: new Date(Date.now() + 3600000).toISOString(),
      };
      return config[key];
    });

    service = new IGDBService(mockHttpService, mockConfigService);
  });

  describe('addImagesUrlToGames', () => {
    it('should add image URLs to games', () => {
      const mockGames = [
        {
          id: 1,
          name: 'Test Game',
          cover: { id: 1, image_id: 123, url: '' },
          artworks: [{ id: 1, artwork_type: 1, image_id: 456, url: '' }],
        },
      ];

      const result = service.addImagesUrlToGames(mockGames as any);

      expect(result[0].cover.url).toBe(
        'https://images.igdb.com/igdb/image/upload/t_original/123.jpg'
      );
      expect(result[0].artworks[0].url).toBe(
        'https://images.igdb.com/igdb/image/upload/t_original/456.jpg'
      );
    });

    it('should filter out logo artworks', () => {
      const mockGames = [
        {
          id: 1,
          name: 'Test Game',
          artworks: [
            { id: 1, artwork_type: 5, image_id: 123, url: '' }, // Logo - should be filtered
            { id: 2, artwork_type: 1, image_id: 456, url: '' }, // Regular - should stay
          ],
        },
      ];

      const result = service.addImagesUrlToGames(mockGames as any);

      expect(result[0].artworks).toHaveLength(1);
      expect(result[0].artworks[0].artwork_type).toBe(1);
    });

    it('should handle empty games array', () => {
      const result = service.addImagesUrlToGames([]);
      expect(result).toEqual([]);
    });

    it('should handle null games', () => {
      const result = service.addImagesUrlToGames(null);
      expect(result).toEqual([]);
    });
  });

  describe('searchGames', () => {
    it('should search games and return formatted response', async () => {
      const mockResponse = [
        { name: 'Count of Games found', count: 5 },
        {
          name: 'Game Search',
          result: [{ id: 1, name: 'Test Game', cover: { id: 1, image_id: 123, url: '' } }],
        },
      ];

      mockHttpService.post.mockReturnValue(of({ data: mockResponse } as any));

      const result = await service.searchGames({ search: 'test', limit: 20, offset: 0 });

      expect(result.total).toBe(5);
      expect(result.data).toHaveLength(1);
      expect(result.page).toBe(1);
      expect(result.hasMore).toBe(false);
    });
  });

  describe('getGameById', () => {
    it('should return game when found', async () => {
      const mockResponse = [{ id: 1, name: 'Test Game' }];
      mockHttpService.post.mockReturnValue(of({ data: mockResponse } as any));

      const result = await service.getGameById(1);

      expect(result).toBeDefined();
      expect(result.id).toBe(1);
    });

    it('should return null when game not found', async () => {
      mockHttpService.post.mockReturnValue(of({ data: [] } as any));

      const result = await service.getGameById(999);

      expect(result).toBeNull();
    });
  });
});
