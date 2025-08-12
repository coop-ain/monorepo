import { AnnouncementDto } from '../../../../../../src/modules/announcement/application/dto/announcement.dto';
import { Announcement } from '../../../../../../src/modules/announcement/domain/entities/announcement.entity';
import { AnnouncementStatus } from '../../../../../../../../shared/src/lib/enums/AnnouncementStatus.enum';
import { AnnouncementTag } from '../../../../../../../../shared/src/lib/enums/AnnouncementTag.enum';

describe('AnnouncementDto', () => {
  const createMockAnnouncement = (overrides = {}): Announcement => {
    const defaults = {
      id: 'ann1',
      title: 'Test Title',
      description: 'Test description for the announcement',
      nbWantedPlayers: 4,
      sessionDate: Math.floor(Date.now() / 1000) + 3600,
      status: AnnouncementStatus.OPEN,
      tags: [AnnouncementTag.COMPETITIVE],
      createdAt: Math.floor(Date.now() / 1000),
      updatedAt: Math.floor(Date.now() / 1000),
      userId: 'user1',
      gameId: 'game1',
      participantIds: ['user2', 'user3'],
      estimatedDuration: 120,
      ...overrides,
    };

    return {
      ...defaults,
      canJoin: jest.fn().mockReturnValue(true),
      canLeave: jest.fn().mockReturnValue(false),
      canEdit: jest.fn().mockReturnValue(false),
      canCancel: jest.fn().mockReturnValue(false),
      isStartingSoon: jest.fn().mockReturnValue(false),
    } as any;
  };

  describe('fromEntity', () => {
    it('should convert announcement entity to DTO with caller', () => {
      const mockAnnouncement = createMockAnnouncement();
      const callerId = 'user2';

      const result = AnnouncementDto.fromEntity(mockAnnouncement, callerId);

      expect(result).toEqual({
        id: 'ann1',
        title: 'Test Title',
        description: 'Test description for the announcement',
        nbWantedPlayers: 4,
        sessionDate: mockAnnouncement.sessionDate,
        status: AnnouncementStatus.OPEN,
        tags: [AnnouncementTag.COMPETITIVE],
        createdAt: mockAnnouncement.createdAt,
        nbParticipants: 2,
        estimatedDuration: 120,
        canJoin: true,
        canLeave: false,
        canEdit: false,
        canCancel: false,
        isStartingSoon: false,
      });

      expect(mockAnnouncement.canJoin).toHaveBeenCalledWith(callerId);
      expect(mockAnnouncement.canLeave).toHaveBeenCalledWith(callerId);
      expect(mockAnnouncement.canEdit).toHaveBeenCalledWith(callerId);
      expect(mockAnnouncement.canCancel).toHaveBeenCalledWith(callerId);
      expect(mockAnnouncement.isStartingSoon).toHaveBeenCalled();
    });

    it('should convert announcement entity to DTO without caller', () => {
      const mockAnnouncement = createMockAnnouncement();

      const result = AnnouncementDto.fromEntity(mockAnnouncement);

      expect(result.canJoin).toBe(false);
      expect(result.canLeave).toBe(false);
      expect(result.canEdit).toBe(false);
      expect(result.canCancel).toBe(false);
      expect(result.isStartingSoon).toBe(false);

      expect(mockAnnouncement.canJoin).not.toHaveBeenCalled();
      expect(mockAnnouncement.canLeave).not.toHaveBeenCalled();
      expect(mockAnnouncement.canEdit).not.toHaveBeenCalled();
      expect(mockAnnouncement.canCancel).not.toHaveBeenCalled();
      expect(mockAnnouncement.isStartingSoon).toHaveBeenCalled();
    });

    it('should handle announcement without estimatedDuration', () => {
      const mockAnnouncement = createMockAnnouncement({ estimatedDuration: undefined });

      const result = AnnouncementDto.fromEntity(mockAnnouncement, 'user1');

      expect(result.estimatedDuration).toBeUndefined();
    });

    it('should calculate nbParticipants correctly', () => {
      const mockAnnouncement = createMockAnnouncement({
        participantIds: ['u1', 'u2', 'u3', 'u4', 'u5'],
      });

      const result = AnnouncementDto.fromEntity(mockAnnouncement);

      expect(result.nbParticipants).toBe(5);
    });

    it('should handle empty participant list', () => {
      const mockAnnouncement = createMockAnnouncement({ participantIds: [] });

      const result = AnnouncementDto.fromEntity(mockAnnouncement);

      expect(result.nbParticipants).toBe(0);
    });
  });
});
