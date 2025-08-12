import { AnnouncementFiltersDto } from '../../../../../../src/modules/announcement/application/dto/announcement-filters.dto';
import { AnnouncementTag } from '../../../../../../../../shared/src/lib/enums/AnnouncementTag.enum';
import { AnnouncementStatus } from '../../../../../../../../shared/src/lib/enums/AnnouncementStatus.enum';

describe('AnnouncementFiltersDto', () => {
  let filtersDto: AnnouncementFiltersDto;

  beforeEach(() => {
    filtersDto = new AnnouncementFiltersDto();
  });

  describe('default values', () => {
    it('should have default limit of 20', () => {
      expect(filtersDto.limit).toBe(20);
    });

    it('should have default offset of 0', () => {
      expect(filtersDto.offset).toBe(0);
    });

    it('should have optional fields as undefined', () => {
      expect(filtersDto.tags).toBeUndefined();
      expect(filtersDto.statuses).toBeUndefined();
      expect(filtersDto.search).toBeUndefined();
      expect(filtersDto.sortBy).toBeUndefined();
      expect(filtersDto.sortDirection).toBeUndefined();
    });
  });

  describe('field assignment', () => {
    it('should accept valid limit values', () => {
      filtersDto.limit = 50;
      expect(filtersDto.limit).toBe(50);
    });

    it('should accept valid offset values', () => {
      filtersDto.offset = 10;
      expect(filtersDto.offset).toBe(10);
    });

    it('should accept tags array', () => {
      filtersDto.tags = [AnnouncementTag.COMPETITIVE, AnnouncementTag.CHILL];
      expect(filtersDto.tags).toEqual([AnnouncementTag.COMPETITIVE, AnnouncementTag.CHILL]);
    });

    it('should accept statuses array', () => {
      filtersDto.statuses = [AnnouncementStatus.OPEN, AnnouncementStatus.FULL];
      expect(filtersDto.statuses).toEqual([AnnouncementStatus.OPEN, AnnouncementStatus.FULL]);
    });

    it('should accept search string', () => {
      filtersDto.search = 'test search';
      expect(filtersDto.search).toBe('test search');
    });

    it('should accept sortBy values', () => {
      filtersDto.sortBy = 'sessionDate';
      expect(filtersDto.sortBy).toBe('sessionDate');

      filtersDto.sortBy = 'createdAt';
      expect(filtersDto.sortBy).toBe('createdAt');

      filtersDto.sortBy = 'nbWantedPlayers';
      expect(filtersDto.sortBy).toBe('nbWantedPlayers');
    });

    it('should accept sortDirection values', () => {
      filtersDto.sortDirection = 'asc';
      expect(filtersDto.sortDirection).toBe('asc');

      filtersDto.sortDirection = 'desc';
      expect(filtersDto.sortDirection).toBe('desc');
    });
  });

  describe('complete filter configuration', () => {
    it('should handle full filter setup', () => {
      filtersDto.limit = 15;
      filtersDto.offset = 30;
      filtersDto.tags = [AnnouncementTag.BEGINNERS];
      filtersDto.statuses = [AnnouncementStatus.OPEN];
      filtersDto.search = 'competitive game';
      filtersDto.sortBy = 'sessionDate';
      filtersDto.sortDirection = 'desc';

      expect(filtersDto.limit).toBe(15);
      expect(filtersDto.offset).toBe(30);
      expect(filtersDto.tags).toEqual([AnnouncementTag.BEGINNERS]);
      expect(filtersDto.statuses).toEqual([AnnouncementStatus.OPEN]);
      expect(filtersDto.search).toBe('competitive game');
      expect(filtersDto.sortBy).toBe('sessionDate');
      expect(filtersDto.sortDirection).toBe('desc');
    });

    it('should handle empty arrays', () => {
      filtersDto.tags = [];
      filtersDto.statuses = [];

      expect(filtersDto.tags).toEqual([]);
      expect(filtersDto.statuses).toEqual([]);
    });
  });
});
