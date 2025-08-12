import { PaginationQueryDto } from '../../../../../src/shared/application/dto/pagination-query.dto';

describe('PaginationQueryDto', () => {
  let paginationDto: PaginationQueryDto;

  beforeEach(() => {
    paginationDto = new PaginationQueryDto();
  });

  describe('default values', () => {
    it('should have default limit of 20', () => {
      expect(paginationDto.limit).toBe(20);
    });

    it('should have default offset of 0', () => {
      expect(paginationDto.offset).toBe(0);
    });
  });

  describe('field assignment', () => {
    it('should accept valid limit values', () => {
      paginationDto.limit = 50;
      expect(paginationDto.limit).toBe(50);
    });

    it('should accept minimum limit value', () => {
      paginationDto.limit = 1;
      expect(paginationDto.limit).toBe(1);
    });

    it('should accept maximum limit value', () => {
      paginationDto.limit = 500;
      expect(paginationDto.limit).toBe(500);
    });

    it('should accept valid offset values', () => {
      paginationDto.offset = 100;
      expect(paginationDto.offset).toBe(100);
    });

    it('should accept minimum offset value', () => {
      paginationDto.offset = 0;
      expect(paginationDto.offset).toBe(0);
    });

    it('should accept large offset values', () => {
      paginationDto.offset = 10000;
      expect(paginationDto.offset).toBe(10000);
    });
  });

  describe('typical pagination scenarios', () => {
    it('should handle first page pagination', () => {
      paginationDto.limit = 10;
      paginationDto.offset = 0;

      expect(paginationDto.limit).toBe(10);
      expect(paginationDto.offset).toBe(0);
    });

    it('should handle second page pagination', () => {
      paginationDto.limit = 20;
      paginationDto.offset = 20;

      expect(paginationDto.limit).toBe(20);
      expect(paginationDto.offset).toBe(20);
    });

    it('should handle large page pagination', () => {
      paginationDto.limit = 100;
      paginationDto.offset = 5000;

      expect(paginationDto.limit).toBe(100);
      expect(paginationDto.offset).toBe(5000);
    });

    it('should handle custom limit with zero offset', () => {
      paginationDto.limit = 15;
      paginationDto.offset = 0;

      expect(paginationDto.limit).toBe(15);
      expect(paginationDto.offset).toBe(0);
    });
  });

  describe('undefined values handling', () => {
    it('should handle undefined limit with default', () => {
      paginationDto.limit = undefined;
      expect(paginationDto.limit).toBeUndefined();
    });

    it('should handle undefined offset with default', () => {
      paginationDto.offset = undefined;
      expect(paginationDto.offset).toBeUndefined();
    });
  });
});
