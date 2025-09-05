import { AnnouncementWithRelationsDto } from '../../../../../../src/modules/announcement/application/dto/announcement-with-relations.dto';
import { AnnouncementDto } from '../../../../../../src/modules/announcement/application/dto/announcement.dto';
import { PublicUserDto } from '../../../../../../src/modules/user/application/dto/public-user.dto';
import { GameExtraLightDto } from '../../../../../../src/modules/game/application/dtos/game-extra-light.dto';
import { AnnouncementStatus } from '../../../../../../../../shared/src/lib/enums/AnnouncementStatus.enum';
import { AnnouncementTag } from '../../../../../../../../shared/src/lib/enums/AnnouncementTag.enum';

describe('AnnouncementWithRelationsDto', () => {
  let withRelationsDto: AnnouncementWithRelationsDto;
  let mockAnnouncementDto: AnnouncementDto;
  let mockOwner: PublicUserDto;
  let mockGame: GameExtraLightDto;
  let mockParticipants: PublicUserDto[];

  beforeEach(() => {
    mockAnnouncementDto = {
      id: 'ann1',
      title: 'Test Announcement',
      description: 'Test description',
      nbWantedPlayers: 4,
      sessionDate: Math.floor(Date.now() / 1000) + 3600,
      status: AnnouncementStatus.OPEN,
      tags: [AnnouncementTag.COMPETITIVE],
      createdAt: Math.floor(Date.now() / 1000),
      nbParticipants: 2,
      estimatedDuration: 120,
      canJoin: true,
      canLeave: false,
      canEdit: false,
      canCancel: false,
      isStartingSoon: false,
    };

    mockOwner = {
      id: 'user1',
      avatarUrl: 'https://test.com/avatar1.png',
      description: 'Owner description',
      isStreamer: true,
      displayName: 'Test Owner',
    };

    mockGame = {
      id: 'game1',
      igdbId: 1,
      name: 'Test Game',
      coverUrl: 'https://test.com/cover.jpg',
    };

    mockParticipants = [
      {
        id: 'user2',
        avatarUrl: 'https://test.com/avatar2.png',
        description: 'Participant 1',
        isStreamer: false,
        displayName: 'Participant One',
      },
      {
        id: 'user3',
        avatarUrl: 'https://test.com/avatar3.png',
        description: 'Participant 2',
        isStreamer: false,
        displayName: 'Participant Two',
      },
    ];

    withRelationsDto = new AnnouncementWithRelationsDto();
  });

  describe('field assignment', () => {
    it('should accept all required relations', () => {
      withRelationsDto.announcement = mockAnnouncementDto;
      withRelationsDto.owner = mockOwner;
      withRelationsDto.game = mockGame;
      withRelationsDto.participants = mockParticipants;

      expect(withRelationsDto.announcement).toEqual(mockAnnouncementDto);
      expect(withRelationsDto.owner).toEqual(mockOwner);
      expect(withRelationsDto.game).toEqual(mockGame);
      expect(withRelationsDto.participants).toEqual(mockParticipants);
    });

    it('should handle empty participants array', () => {
      withRelationsDto.participants = [];
      expect(withRelationsDto.participants).toEqual([]);
    });

    it('should handle single participant', () => {
      const singleParticipant = [mockParticipants[0]];
      withRelationsDto.participants = singleParticipant;
      expect(withRelationsDto.participants).toEqual(singleParticipant);
    });

    it('should handle multiple participants', () => {
      const manyParticipants = [
        ...mockParticipants,
        {
          id: 'user4',
          avatarUrl: 'https://test.com/avatar4.png',
          description: 'Participant 3',
          isStreamer: true,
          displayName: 'Participant Three',
        },
      ];
      withRelationsDto.participants = manyParticipants;
      expect(withRelationsDto.participants).toEqual(manyParticipants);
      expect(withRelationsDto.participants).toHaveLength(3);
    });
  });

  describe('complete DTO configuration', () => {
    it('should handle full with relations DTO setup', () => {
      const completeDto: AnnouncementWithRelationsDto = {
        announcement: mockAnnouncementDto,
        owner: mockOwner,
        game: mockGame,
        participants: mockParticipants,
      };

      expect(completeDto.announcement).toEqual(mockAnnouncementDto);
      expect(completeDto.owner).toEqual(mockOwner);
      expect(completeDto.game).toEqual(mockGame);
      expect(completeDto.participants).toEqual(mockParticipants);
    });

    it('should maintain reference integrity', () => {
      withRelationsDto.announcement = mockAnnouncementDto;
      withRelationsDto.owner = mockOwner;
      withRelationsDto.game = mockGame;
      withRelationsDto.participants = mockParticipants;

      expect(withRelationsDto.announcement.id).toBe('ann1');
      expect(withRelationsDto.owner.id).toBe('user1');
      expect(withRelationsDto.game.id).toBe('game1');
      expect(withRelationsDto.participants[0].id).toBe('user2');
      expect(withRelationsDto.participants[1].id).toBe('user3');
    });

    it('should handle different announcement statuses in relations', () => {
      const closedAnnouncement = { ...mockAnnouncementDto, status: AnnouncementStatus.CLOSED };
      withRelationsDto.announcement = closedAnnouncement;

      expect(withRelationsDto.announcement.status).toBe(AnnouncementStatus.CLOSED);
    });
  });
});
