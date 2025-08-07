import { PaginationUtils } from '../../../lib/utils/pagination.utils';

describe('PaginationUtils', () => {
  describe('calculateOffset', () => {
    it('calculates offset correctly', () => {
      expect(PaginationUtils.calculateOffset(1, 10)).toBe(0);
      expect(PaginationUtils.calculateOffset(3, 20)).toBe(40);
    });

    it('throws if page <= 0', () => {
      expect(() => PaginationUtils.calculateOffset(0, 10)).toThrow('Page must be greater than 0');
      expect(() => PaginationUtils.calculateOffset(-1, 10)).toThrow('Page must be greater than 0');
    });

    it('throws if pageSize <= 0', () => {
      expect(() => PaginationUtils.calculateOffset(1, 0)).toThrow(
        'Page size must be greater than 0'
      );
      expect(() => PaginationUtils.calculateOffset(1, -5)).toThrow(
        'Page size must be greater than 0'
      );
    });
  });

  describe('calculatePage', () => {
    it('calculates page correctly', () => {
      expect(PaginationUtils.calculatePage(0, 10)).toBe(1);
      expect(PaginationUtils.calculatePage(20, 10)).toBe(3);
    });

    it('throws if offset < 0', () => {
      expect(() => PaginationUtils.calculatePage(-1, 10)).toThrow('Offset cannot be negative');
    });

    it('throws if limit <= 0', () => {
      expect(() => PaginationUtils.calculatePage(0, 0)).toThrow('Limit must be greater than 0');
      expect(() => PaginationUtils.calculatePage(0, -5)).toThrow('Limit must be greater than 0');
    });
  });

  describe('calculateTotalPages', () => {
    it('calculates total pages correctly', () => {
      expect(PaginationUtils.calculateTotalPages(0, 10)).toBe(0);
      expect(PaginationUtils.calculateTotalPages(55, 10)).toBe(6);
    });

    it('throws if total < 0', () => {
      expect(() => PaginationUtils.calculateTotalPages(-1, 10)).toThrow('Total cannot be negative');
    });

    it('throws if limit <= 0', () => {
      expect(() => PaginationUtils.calculateTotalPages(10, 0)).toThrow(
        'Limit must be greater than 0'
      );
      expect(() => PaginationUtils.calculateTotalPages(10, -2)).toThrow(
        'Limit must be greater than 0'
      );
    });
  });

  describe('calculateHasMore', () => {
    it('calculates hasMore correctly', () => {
      expect(PaginationUtils.calculateHasMore(0, 10, 15)).toBe(true);
      expect(PaginationUtils.calculateHasMore(10, 10, 15)).toBe(false);
    });

    it('throws if offset < 0', () => {
      expect(() => PaginationUtils.calculateHasMore(-1, 10, 10)).toThrow(
        'Offset cannot be negative'
      );
    });

    it('throws if limit <= 0', () => {
      expect(() => PaginationUtils.calculateHasMore(0, 0, 10)).toThrow(
        'Limit must be greater than 0'
      );
    });

    it('throws if total < 0', () => {
      expect(() => PaginationUtils.calculateHasMore(0, 10, -1)).toThrow('Total cannot be negative');
    });
  });

  describe('createPaginationMeta', () => {
    it('creates correct pagination meta', () => {
      const meta = PaginationUtils.createPaginationMeta(20, 10, 55);
      expect(meta).toEqual({
        total: 55,
        page: 3,
        limit: 10,
        offset: 20,
        totalPages: 6,
        hasMore: true,
      });
    });

    it('throws on invalid params', () => {
      expect(() => PaginationUtils.createPaginationMeta(-1, 10, 55)).toThrow(
        'Offset cannot be negative'
      );
      expect(() => PaginationUtils.createPaginationMeta(0, 0, 55)).toThrow(
        'Limit must be greater than 0'
      );
      expect(() => PaginationUtils.createPaginationMeta(0, 10, -5)).toThrow(
        'Total cannot be negative'
      );
    });
  });
});
