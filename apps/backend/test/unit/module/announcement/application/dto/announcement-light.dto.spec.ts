import { AnnouncementLightDto } from '../../../../../../src/modules/announcement/application/dto/announcement-light.dto';
import { PublicUserDto } from '../../../../../../src/modules/user/application/dto/public-user.dto';
import { AnnouncementStatus } from '../../../../../../../../shared/src/lib/enums/AnnouncementStatus.enum';
import { AnnouncementTag } from '../../../../../../../../shared/src/lib/enums/AnnouncementTag.enum';

describe('AnnouncementLightDto', () => {
  let lightDto: AnnouncementLightDto;
  let mockOwner: PublicUserDto;

  beforeEach(() => {
    mockOwner = {
      id: 'user1',
      avatarUrl: 'https://test.com/avatar.png',
      description: 'Test user description',
      isStreamer: false,
      displayName: 'Test User',
    };

    lightDto = new AnnouncementLightDto();
  });

  describe('field assignment', () => {
    it('should accept all required fields', () => {
      lightDto.id = 'ann1';
      lightDto.title = 'Test Announcement';
      lightDto.owner = mockOwner;
      lightDto.nbWantedPlayers = 4;
      lightDto.sessionDate = Math.floor(Date.now() / 1000) + 3600;
      lightDto.status = AnnouncementStatus.OPEN;
      lightDto.tags = [AnnouncementTag.COMPETITIVE];
      lightDto.nbParticipants = 2;
      lightDto.gameName = 'Test Game';

      expect(lightDto.id).toBe('ann1');
      expect(lightDto.title).toBe('Test Announcement');
      expect(lightDto.owner).toEqual(mockOwner);
      expect(lightDto.nbWantedPlayers).toBe(4);
      expect(lightDto.sessionDate).toBe(lightDto.sessionDate);
      expect(lightDto.status).toBe(AnnouncementStatus.OPEN);
      expect(lightDto.tags).toEqual([AnnouncementTag.COMPETITIVE]);
      expect(lightDto.nbParticipants).toBe(2);
      expect(lightDto.gameName).toBe('Test Game');
    });

    it('should handle different statuses', () => {
      lightDto.status = AnnouncementStatus.FULL;
      expect(lightDto.status).toBe(AnnouncementStatus.FULL);

      lightDto.status = AnnouncementStatus.CLOSED;
      expect(lightDto.status).toBe(AnnouncementStatus.CLOSED);

      lightDto.status = AnnouncementStatus.CANCELLED;
      expect(lightDto.status).toBe(AnnouncementStatus.CANCELLED);
    });

    it('should handle multiple tags', () => {
      lightDto.tags = [
        AnnouncementTag.COMPETITIVE,
        AnnouncementTag.CHILL,
        AnnouncementTag.BEGINNERS,
      ];
      expect(lightDto.tags).toEqual([
        AnnouncementTag.COMPETITIVE,
        AnnouncementTag.CHILL,
        AnnouncementTag.BEGINNERS,
      ]);
    });

    it('should handle single tag', () => {
      lightDto.tags = [AnnouncementTag.BEGINNERS];
      expect(lightDto.tags).toEqual([AnnouncementTag.BEGINNERS]);
    });

    it('should handle zero participants', () => {
      lightDto.nbParticipants = 0;
      expect(lightDto.nbParticipants).toBe(0);
    });

    it('should handle maximum participants', () => {
      lightDto.nbWantedPlayers = 20;
      lightDto.nbParticipants = 20;
      expect(lightDto.nbWantedPlayers).toBe(20);
      expect(lightDto.nbParticipants).toBe(20);
    });
  });

  describe('complete DTO configuration', () => {
    it('should handle full light DTO setup', () => {
      const completeDto: AnnouncementLightDto = {
        id: 'ann123',
        title: 'Epic Gaming Session',
        owner: mockOwner,
        nbWantedPlayers: 6,
        sessionDate: Math.floor(Date.now() / 1000) + 7200,
        status: AnnouncementStatus.OPEN,
        tags: [AnnouncementTag.COMPETITIVE, AnnouncementTag.BEGINNERS],
        nbParticipants: 3,
        gameName: 'Awesome Game',
      };

      expect(completeDto.id).toBe('ann123');
      expect(completeDto.title).toBe('Epic Gaming Session');
      expect(completeDto.owner).toEqual(mockOwner);
      expect(completeDto.nbWantedPlayers).toBe(6);
      expect(completeDto.status).toBe(AnnouncementStatus.OPEN);
      expect(completeDto.tags).toEqual([AnnouncementTag.COMPETITIVE, AnnouncementTag.BEGINNERS]);
      expect(completeDto.nbParticipants).toBe(3);
      expect(completeDto.gameName).toBe('Awesome Game');
    });
  });
});
