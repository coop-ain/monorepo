import { GameDto } from '../../../../../../src/modules/game/application/dtos/game.dto';
import { Game } from '../../../../../../src/modules/game/domain/entities/game.entity';
import { GameLightDto } from '../../../../../../src/modules/game/application/dtos/game-light.dto';

describe('GameDto', () => {
  const baseGame = new Game(
    'game-123',
    123456,
    'The Witcher 3',
    'witcher-3',
    'original-cover.jpg',
    'storyline',
    'summary',
    1680000000,
    150,
    82.8807923035723,
    2000,
    0.91234,
    ['Witcher 3', 'TW3'],
    ['RPG'],
    ['PC', 'PS5'],
    ['art1.jpg', 'art2.jpg'],
    Date.now(),
    Date.now()
  );

  describe('fromEntity', () => {
    it('should convert Game to GameDto correctly', () => {
      const dto = GameDto.fromEntity(baseGame, true);

      expect(dto).toEqual({
        id: baseGame.id,
        igdbId: baseGame.igdbId,
        name: baseGame.name,
        coverUrl: GameLightDto.optimizeCoverUrl(baseGame.coverUrl),
        score: 83, // 82.8807923035723, arrondi
        alternativeNames: baseGame.alternativeNames,
        artworkUrls: baseGame.artworkUrls,
        isInUserLibrary: true,
      });
    });

    it('should round score correctly using percentScore()', () => {
      const dto = GameDto.fromEntity({ ...baseGame, totalRating: 87.65588 }, false);
      expect(dto.score).toBe(88);
    });

    it('should return undefined score if weightedScore is undefined or null', () => {
      const dto1 = GameDto.fromEntity({ ...baseGame, totalRating: undefined }, false);
      const dto2 = GameDto.fromEntity({ ...baseGame, totalRating: null as any }, false);

      expect(dto1.score).toBeUndefined();
      expect(dto2.score).toBeUndefined();
    });

    it('should call optimizeCoverUrl with the cover url', () => {
      const spy = jest
        .spyOn(GameLightDto, 'optimizeCoverUrl')
        .mockReturnValue('optimized-cover.jpg');

      const dto = GameDto.fromEntity(baseGame);

      expect(spy).toHaveBeenCalledWith(baseGame.coverUrl);
      expect(dto.coverUrl).toBe('optimized-cover.jpg');

      spy.mockRestore();
    });

    it('should include isInUserLibrary if provided', () => {
      const dto = GameDto.fromEntity(baseGame, false);
      expect(dto.isInUserLibrary).toBe(false);
    });

    it('should have isInUserLibrary undefined if not provided', () => {
      const dto = GameDto.fromEntity(baseGame);
      expect(dto.isInUserLibrary).toBeUndefined();
    });
  });
});
