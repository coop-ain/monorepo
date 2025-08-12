import { GameSearchDto } from '../../../../../../src/modules/game/application/dtos/game-search.dto';

describe('GameSearchDto', () => {
  let gameSearchDto: GameSearchDto;

  beforeEach(() => {
    gameSearchDto = new GameSearchDto();
  });

  describe('inheritance from PaginationQueryDto', () => {
    it('should inherit default limit from PaginationQueryDto', () => {
      expect(gameSearchDto.limit).toBe(20);
    });

    it('should inherit default offset from PaginationQueryDto', () => {
      expect(gameSearchDto.offset).toBe(0);
    });

    it('should allow setting pagination values', () => {
      gameSearchDto.limit = 50;
      gameSearchDto.offset = 100;

      expect(gameSearchDto.limit).toBe(50);
      expect(gameSearchDto.offset).toBe(100);
    });
  });

  describe('search field', () => {
    it('should have default empty string search', () => {
      expect(gameSearchDto.search).toBe('');
    });

    it('should accept search string', () => {
      gameSearchDto.search = 'minecraft';
      expect(gameSearchDto.search).toBe('minecraft');
    });

    it('should accept undefined search', () => {
      gameSearchDto.search = undefined;
      expect(gameSearchDto.search).toBeUndefined();
    });

    it('should accept empty search string', () => {
      gameSearchDto.search = '';
      expect(gameSearchDto.search).toBe('');
    });

    it('should accept search with special characters', () => {
      gameSearchDto.search = 'Grand Theft Auto: Vice City';
      expect(gameSearchDto.search).toBe('Grand Theft Auto: Vice City');
    });
  });

  describe('complete search configurations', () => {
    it('should handle global search with pagination', () => {
      gameSearchDto.search = '';
      gameSearchDto.limit = 30;
      gameSearchDto.offset = 0;

      expect(gameSearchDto.search).toBe('');
      expect(gameSearchDto.limit).toBe(30);
      expect(gameSearchDto.offset).toBe(0);
    });

    it('should handle specific search with pagination', () => {
      gameSearchDto.search = 'zelda';
      gameSearchDto.limit = 15;
      gameSearchDto.offset = 45;

      expect(gameSearchDto.search).toBe('zelda');
      expect(gameSearchDto.limit).toBe(15);
      expect(gameSearchDto.offset).toBe(45);
    });

    it('should handle first page search', () => {
      gameSearchDto.search = 'pokemon';
      gameSearchDto.limit = 20;
      gameSearchDto.offset = 0;

      expect(gameSearchDto.search).toBe('pokemon');
      expect(gameSearchDto.limit).toBe(20);
      expect(gameSearchDto.offset).toBe(0);
    });

    it('should handle subsequent page search', () => {
      gameSearchDto.search = 'mario';
      gameSearchDto.limit = 10;
      gameSearchDto.offset = 20;

      expect(gameSearchDto.search).toBe('mario');
      expect(gameSearchDto.limit).toBe(10);
      expect(gameSearchDto.offset).toBe(20);
    });
  });

  describe('realistic game search scenarios', () => {
    it('should handle popular game searches', () => {
      const popularGames = ['minecraft', 'fortnite', 'valorant', 'apex legends'];

      popularGames.forEach(game => {
        gameSearchDto.search = game;
        expect(gameSearchDto.search).toBe(game);
      });
    });

    it('should handle partial game name search', () => {
      gameSearchDto.search = 'call of';
      expect(gameSearchDto.search).toBe('call of');
    });

    it('should handle genre-based search terms', () => {
      gameSearchDto.search = 'racing';
      expect(gameSearchDto.search).toBe('racing');
    });

    it('should handle year-based search', () => {
      gameSearchDto.search = '2023';
      expect(gameSearchDto.search).toBe('2023');
    });

    it('should handle platform-specific search', () => {
      gameSearchDto.search = 'nintendo switch';
      expect(gameSearchDto.search).toBe('nintendo switch');
    });
  });

  describe('edge cases', () => {
    it('should handle search with numbers only', () => {
      gameSearchDto.search = '2023';
      expect(gameSearchDto.search).toBe('2023');
    });

    it('should handle search with whitespace', () => {
      gameSearchDto.search = '  spaced game  ';
      expect(gameSearchDto.search).toBe('  spaced game  ');
    });

    it('should handle very short search terms', () => {
      gameSearchDto.search = 'a';
      expect(gameSearchDto.search).toBe('a');
    });

    it('should handle long search queries', () => {
      const longSearch = 'the elder scrolls v skyrim legendary edition complete';
      gameSearchDto.search = longSearch;
      expect(gameSearchDto.search).toBe(longSearch);
    });

    it('should handle search with special characters and emojis', () => {
      gameSearchDto.search = 'Pokémon GO 🎮';
      expect(gameSearchDto.search).toBe('Pokémon GO 🎮');
    });
  });
});
