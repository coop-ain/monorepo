import { CreateAnnouncementDto } from '../../../../../../src/modules/announcement/application/dto/create-announcement.dto';
import { AnnouncementTag } from '../../../../../../../../shared/src/lib/enums/AnnouncementTag.enum';
import { AnnouncementStatus } from '../../../../../../../../shared/src/lib/enums/AnnouncementStatus.enum';

describe('CreateAnnouncementDto', () => {
  let createDto: CreateAnnouncementDto;

  beforeEach(() => {
    createDto = new CreateAnnouncementDto();
    createDto.title = 'Test Title';
    createDto.description = 'Test description for the announcement';
    createDto.nbWantedPlayers = 4;
    createDto.sessionDate = Math.floor(Date.now() / 1000) + 3600;
    createDto.tags = [AnnouncementTag.COMPETITIVE, AnnouncementTag.CHILL];
    createDto.gameId = 'game123';
    createDto.estimatedDuration = 120;
  });

  describe('toDomain', () => {
    it('should convert DTO to domain data', () => {
      const result = createDto.toDomain();

      expect(result).toEqual({
        title: 'Test Title',
        description: 'Test description for the announcement',
        nbWantedPlayers: 4,
        sessionDate: createDto.sessionDate,
        tags: [AnnouncementTag.COMPETITIVE, AnnouncementTag.CHILL],
        gameId: 'game123',
        estimatedDuration: 120,
        status: AnnouncementStatus.OPEN,
      });
    });

    it('should set status to OPEN automatically', () => {
      const result = createDto.toDomain();

      expect(result.status).toBe(AnnouncementStatus.OPEN);
    });

    it('should convert tags to string array', () => {
      const result = createDto.toDomain();

      expect(Array.isArray(result.tags)).toBe(true);
      expect(result.tags).toEqual([AnnouncementTag.COMPETITIVE, AnnouncementTag.CHILL]);
    });

    it('should handle optional estimatedDuration', () => {
      createDto.estimatedDuration = undefined;

      const result = createDto.toDomain();

      expect(result.estimatedDuration).toBeUndefined();
    });

    it('should preserve all required fields', () => {
      const result = createDto.toDomain();

      expect(result.title).toBe(createDto.title);
      expect(result.description).toBe(createDto.description);
      expect(result.nbWantedPlayers).toBe(createDto.nbWantedPlayers);
      expect(result.sessionDate).toBe(createDto.sessionDate);
      expect(result.gameId).toBe(createDto.gameId);
    });

    it('should handle single tag', () => {
      createDto.tags = [AnnouncementTag.BEGINNERS];

      const result = createDto.toDomain();

      expect(result.tags).toEqual([AnnouncementTag.BEGINNERS]);
    });
  });
});
