import { UpdateAnnouncementDto } from '../../../../../../src/modules/announcement/application/dto/update-announcement.dto';
import { AnnouncementTag } from '../../../../../../../../shared/src/lib/enums/AnnouncementTag.enum';
import { AnnouncementStatus } from '../../../../../../../../shared/src/lib/enums/AnnouncementStatus.enum';

describe('UpdateAnnouncementDto', () => {
  let updateDto: UpdateAnnouncementDto;

  beforeEach(() => {
    updateDto = new UpdateAnnouncementDto();
  });

  describe('toDomain', () => {
    it('should convert DTO to domain data with all fields', () => {
      updateDto.title = 'Updated Title';
      updateDto.description = 'Updated description for the announcement';
      updateDto.nbWantedPlayers = 6;
      updateDto.sessionDate = Math.floor(Date.now() / 1000) + 7200;
      updateDto.tags = [AnnouncementTag.BEGINNERS];
      updateDto.estimatedDuration = 180;
      updateDto.status = AnnouncementStatus.CANCELLED;

      const result = updateDto.toDomain();

      expect(result).toEqual({
        title: 'Updated Title',
        description: 'Updated description for the announcement',
        nbWantedPlayers: 6,
        sessionDate: updateDto.sessionDate,
        tags: [AnnouncementTag.BEGINNERS],
        estimatedDuration: 180,
        status: AnnouncementStatus.CANCELLED,
      });
    });

    it('should handle partial updates', () => {
      updateDto.title = 'Only Title Updated';

      const result = updateDto.toDomain();

      expect(result).toEqual({
        title: 'Only Title Updated',
        tags: undefined,
      });
    });

    it('should convert tags to string array', () => {
      updateDto.tags = [AnnouncementTag.COMPETITIVE, AnnouncementTag.CHILL];

      const result = updateDto.toDomain();

      expect(Array.isArray(result.tags)).toBe(true);
      expect(result.tags).toEqual([AnnouncementTag.COMPETITIVE, AnnouncementTag.CHILL]);
    });

    it('should handle undefined tags', () => {
      updateDto.tags = undefined;

      const result = updateDto.toDomain();

      expect(result.tags).toBeUndefined();
    });

    it('should preserve optional fields when set', () => {
      updateDto.estimatedDuration = 240;

      const result = updateDto.toDomain();

      expect(result.estimatedDuration).toBe(240);
    });

    it('should handle undefined optional fields', () => {
      const result = updateDto.toDomain();

      expect(result.estimatedDuration).toBeUndefined();
      expect(result.status).toBeUndefined();
    });

    it('should handle status update', () => {
      updateDto.status = AnnouncementStatus.OPEN;

      const result = updateDto.toDomain();

      expect(result.status).toBe(AnnouncementStatus.OPEN);
    });

    it('should handle empty DTO', () => {
      const result = updateDto.toDomain();

      expect(result).toEqual({
        tags: undefined,
      });
    });
  });
});
