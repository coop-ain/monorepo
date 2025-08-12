import { PaginationResponseDto } from '../../../../../src/shared/application/dto/pagination-response.dto';

describe('PaginationResponseDto', () => {
  let paginationResponse: PaginationResponseDto<string>;

  beforeEach(() => {
    paginationResponse = new PaginationResponseDto<string>();
  });

  describe('constructor defaults', () => {
    it('should initialize with default values', () => {
      expect(paginationResponse.total).toBe(0);
      expect(paginationResponse.data).toEqual([]);
      expect(paginationResponse.page).toBe(0);
      expect(paginationResponse.limit).toBe(0);
      expect(paginationResponse.offset).toBe(0);
      expect(paginationResponse.totalPages).toBe(0);
      expect(paginationResponse.hasMore).toBe(false);
    });
  });

  describe('field assignment', () => {
    it('should accept all pagination fields', () => {
      paginationResponse.total = 100;
      paginationResponse.data = ['item1', 'item2', 'item3'];
      paginationResponse.page = 1;
      paginationResponse.limit = 20;
      paginationResponse.offset = 0;
      paginationResponse.totalPages = 5;
      paginationResponse.hasMore = true;

      expect(paginationResponse.total).toBe(100);
      expect(paginationResponse.data).toEqual(['item1', 'item2', 'item3']);
      expect(paginationResponse.page).toBe(1);
      expect(paginationResponse.limit).toBe(20);
      expect(paginationResponse.offset).toBe(0);
      expect(paginationResponse.totalPages).toBe(5);
      expect(paginationResponse.hasMore).toBe(true);
    });

    it('should handle empty data array', () => {
      paginationResponse.data = [];
      expect(paginationResponse.data).toEqual([]);
      expect(paginationResponse.data).toHaveLength(0);
    });

    it('should handle large data arrays', () => {
      const largeArray = Array.from({ length: 50 }, (_, i) => `item${i + 1}`);
      paginationResponse.data = largeArray;
      expect(paginationResponse.data).toHaveLength(50);
      expect(paginationResponse.data[0]).toBe('item1');
      expect(paginationResponse.data[49]).toBe('item50');
    });
  });

  describe('generic type support', () => {
    it('should work with number arrays', () => {
      const numberResponse = new PaginationResponseDto<number>();
      numberResponse.data = [1, 2, 3, 4, 5];

      expect(numberResponse.data).toEqual([1, 2, 3, 4, 5]);
      expect(typeof numberResponse.data[0]).toBe('number');
    });

    it('should work with object arrays', () => {
      interface TestItem {
        id: string;
        name: string;
      }

      const objectResponse = new PaginationResponseDto<TestItem>();
      objectResponse.data = [
        { id: '1', name: 'Item 1' },
        { id: '2', name: 'Item 2' },
      ];

      expect(objectResponse.data).toHaveLength(2);
      expect(objectResponse.data[0].id).toBe('1');
      expect(objectResponse.data[0].name).toBe('Item 1');
    });
  });

  describe('pagination scenarios', () => {
    it('should represent first page with more pages', () => {
      paginationResponse.total = 100;
      paginationResponse.data = ['item1', 'item2'];
      paginationResponse.page = 1;
      paginationResponse.limit = 20;
      paginationResponse.offset = 0;
      paginationResponse.totalPages = 5;
      paginationResponse.hasMore = true;

      expect(paginationResponse.page).toBe(1);
      expect(paginationResponse.hasMore).toBe(true);
      expect(paginationResponse.totalPages).toBe(5);
    });

    it('should represent last page with no more pages', () => {
      paginationResponse.total = 100;
      paginationResponse.data = ['item81', 'item82'];
      paginationResponse.page = 5;
      paginationResponse.limit = 20;
      paginationResponse.offset = 80;
      paginationResponse.totalPages = 5;
      paginationResponse.hasMore = false;

      expect(paginationResponse.page).toBe(5);
      expect(paginationResponse.hasMore).toBe(false);
      expect(paginationResponse.offset).toBe(80);
    });

    it('should represent empty result set', () => {
      paginationResponse.total = 0;
      paginationResponse.data = [];
      paginationResponse.page = 0;
      paginationResponse.limit = 20;
      paginationResponse.offset = 0;
      paginationResponse.totalPages = 0;
      paginationResponse.hasMore = false;

      expect(paginationResponse.total).toBe(0);
      expect(paginationResponse.data).toEqual([]);
      expect(paginationResponse.totalPages).toBe(0);
      expect(paginationResponse.hasMore).toBe(false);
    });
  });
});
