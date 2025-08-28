import { USER_REPOSITORY } from '../../../../../../src/modules/user/domain/ports/user.repository.interface';
import { Test, TestingModule } from '@nestjs/testing';
import { LeaveAnnouncementUseCase } from '../../../../../../src/modules/announcement/application/use-cases/leave-announcement.use-case';
import {
  ANNOUNCEMENT_REPOSITORY,
  IAnnouncementRepository,
} from '../../../../../../src/modules/announcement/domain/ports/announcement.repository.interface';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../../../../../../src/modules/announcement/application/ports/announcement-query.handler';
import { Announcement } from '../../../../../../src/modules/announcement/domain/entities/announcement.entity';
import { AnnouncementStatus, AnnouncementTag } from '../../../../../../../../shared/src';
import { AnnouncementWithRelationsDto } from '../../../../../../src/modules/announcement/application/dto/announcement-with-relations.dto';
import { NotFoundException } from '@nestjs/common';
import { WebPushService } from '../../../../../../src/modules/notification/infrastructure/services/web-push.service';

jest.mock(
  '../../../../../../src/modules/notification/infrastructure/services/web-push.service',
  () => {
    return {
      WebPushService: jest.fn().mockImplementation(() => ({
        sendToUsers: jest.fn().mockResolvedValue(undefined),
      })),
    };
  }
);

describe('LeaveAnnouncementUseCase', () => {
  let useCase: LeaveAnnouncementUseCase;
  let mockRepository: jest.Mocked<IAnnouncementRepository>;
  let mockQueryHandler: jest.Mocked<IAnnouncementQueryHandler>;
  let mockWebPushService: jest.Mocked<WebPushService>;

  const mockUserId = 'user123';
  const mockAnnouncementId = 'announcement456';
  const mockGameId = 'game789';
  const mockOwnerId = 'owner123';

  const mockExistingAnnouncement = new Announcement(
    mockAnnouncementId,
    'Test Announcement',
    'Test Description',
    3,
    Math.floor(Date.now() / 1000) + 3600,
    AnnouncementStatus.OPEN,
    [AnnouncementTag.COMPETITIVE],
    Math.floor(Date.now() / 1000),
    Math.floor(Date.now() / 1000),
    mockOwnerId,
    mockGameId,
    [mockUserId, 'user456']
  );

  const mockAnnouncementWithRelations: AnnouncementWithRelationsDto = {
    announcement: {
      id: mockAnnouncementId,
      title: 'Test Announcement',
      description: 'Test Description',
      nbWantedPlayers: 3,
      sessionDate: Math.floor(Date.now() / 1000) + 3600,
      status: AnnouncementStatus.OPEN,
      tags: [AnnouncementTag.COMPETITIVE],
      createdAt: Math.floor(Date.now() / 1000),
      nbParticipants: 1,
      estimatedDuration: undefined,
      canJoin: false,
      canLeave: true,
      canEdit: false,
      canCancel: false,
      isStartingSoon: false,
    },
    owner: {
      id: mockOwnerId,
      displayName: 'OwnerUser',
      avatarUrl: 'https://example.com/owner.jpg',
      description: 'Owner description',
      isStreamer: false,
    },
    game: {
      id: mockGameId,
      name: 'Test Game',
      coverUrl: 'https://example.com/cover.jpg',
    },
    participants: [
      {
        id: 'user456',
        displayName: 'OtherUser',
        avatarUrl: 'https://example.com/other.jpg',
        description: 'Other user description',
        isStreamer: false,
      },
    ],
  };

  beforeEach(async () => {
    const mockRepositoryValue: jest.Mocked<IAnnouncementRepository> = {
      findById: jest.fn(),
      exists: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      addParticipant: jest.fn(),
      removeParticipant: jest.fn(),
      hasActiveAnnouncementForGame: jest.fn(),
    };

    const mockQueryHandlerValue: jest.Mocked<IAnnouncementQueryHandler> = {
      findAnnouncementWithDetails: jest.fn(),
      findGameAnnouncements: jest.fn(),
      findUserJoinedAnnouncements: jest.fn(),
      findUserPostedAnnouncements: jest.fn(),
    };
    const mockUserRepoValue = {
      findById: jest.fn().mockResolvedValue({
        id: mockUserId,
        displayName: 'Test User',
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LeaveAnnouncementUseCase,
        {
          provide: ANNOUNCEMENT_REPOSITORY,
          useValue: mockRepositoryValue,
        },
        {
          provide: ANNOUNCEMENT_QUERY_HANDLER,
          useValue: mockQueryHandlerValue,
        },
        WebPushService,
        {
          provide: USER_REPOSITORY,
          useValue: mockUserRepoValue,
        },
      ],
    }).compile();

    useCase = module.get<LeaveAnnouncementUseCase>(LeaveAnnouncementUseCase);
    mockRepository = module.get(ANNOUNCEMENT_REPOSITORY);
    mockQueryHandler = module.get(ANNOUNCEMENT_QUERY_HANDLER);
    mockWebPushService = module.get(WebPushService);
  });

  describe('execute', () => {
    it('should successfully remove user from announcement', async () => {
      jest.spyOn(mockExistingAnnouncement, 'validateCanLeave').mockImplementation();
      jest.spyOn(mockExistingAnnouncement, 'ensureCorrectStatus').mockReturnValue(false);
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockRepository.removeParticipant.mockResolvedValue();
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      const result = await useCase.execute(mockAnnouncementId, mockUserId);

      expect(mockRepository.findById).toHaveBeenCalledWith(mockAnnouncementId);
      expect(mockExistingAnnouncement.validateCanLeave).toHaveBeenCalledWith(mockUserId);
      expect(mockRepository.removeParticipant).toHaveBeenCalledWith(mockUserId, mockAnnouncementId);
      expect(mockExistingAnnouncement.participantIds).not.toContain(mockUserId);
      expect(mockRepository.update).not.toHaveBeenCalled();
      expect(mockQueryHandler.findAnnouncementWithDetails).toHaveBeenCalledWith(
        mockAnnouncementId,
        mockUserId
      );
      expect(result).toEqual(mockAnnouncementWithRelations);
    });

    it('should update announcement status when ensureCorrectStatus returns true', async () => {
      jest.spyOn(mockExistingAnnouncement, 'validateCanLeave').mockImplementation();
      jest.spyOn(mockExistingAnnouncement, 'ensureCorrectStatus').mockReturnValue(true);
      mockExistingAnnouncement.status = AnnouncementStatus.FULL;
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockRepository.removeParticipant.mockResolvedValue();
      mockRepository.update.mockResolvedValue(mockExistingAnnouncement);
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      const result = await useCase.execute(mockAnnouncementId, mockUserId);

      expect(mockRepository.update).toHaveBeenCalledWith(mockAnnouncementId, {
        status: AnnouncementStatus.FULL,
      });
      expect(result).toEqual(mockAnnouncementWithRelations);
    });

    it('should throw NotFoundException when announcement does not exist', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(
        new NotFoundException('Announcement not found')
      );

      expect(mockRepository.findById).toHaveBeenCalledWith(mockAnnouncementId);
      expect(mockRepository.removeParticipant).not.toHaveBeenCalled();
    });

    it('should propagate validation errors from validateCanLeave', async () => {
      const validationError = new Error('User is not a participant');
      jest.spyOn(mockExistingAnnouncement, 'validateCanLeave').mockImplementation(() => {
        throw validationError;
      });
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(
        validationError
      );

      expect(mockRepository.removeParticipant).not.toHaveBeenCalled();
    });

    it('should handle repository findById errors', async () => {
      const repoError = new Error('Database connection failed');
      mockRepository.findById.mockRejectedValue(repoError);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(repoError);
    });

    it('should handle repository removeParticipant errors', async () => {
      jest.spyOn(mockExistingAnnouncement, 'validateCanLeave').mockImplementation();
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);

      const removeError = new Error('Remove participant failed');
      mockRepository.removeParticipant.mockRejectedValue(removeError);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(removeError);

      expect(mockRepository.removeParticipant).toHaveBeenCalledWith(mockUserId, mockAnnouncementId);
    });

    it('should handle repository update errors when status changes', async () => {
      jest.spyOn(mockExistingAnnouncement, 'validateCanLeave').mockImplementation();
      jest.spyOn(mockExistingAnnouncement, 'ensureCorrectStatus').mockReturnValue(true);
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockRepository.removeParticipant.mockResolvedValue();

      const updateError = new Error('Update failed');
      mockRepository.update.mockRejectedValue(updateError);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(updateError);
    });

    it('should handle query handler errors', async () => {
      jest.spyOn(mockExistingAnnouncement, 'validateCanLeave').mockImplementation();
      jest.spyOn(mockExistingAnnouncement, 'ensureCorrectStatus').mockReturnValue(false);
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockRepository.removeParticipant.mockResolvedValue();

      const queryError = new Error('Query failed');
      mockQueryHandler.findAnnouncementWithDetails.mockRejectedValue(queryError);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(queryError);
    });

    it('should handle empty announcement id', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(useCase.execute('', mockUserId)).rejects.toThrow(
        new NotFoundException('Announcement not found')
      );

      expect(mockRepository.findById).toHaveBeenCalledWith('');
    });

    it('should handle null announcement id', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(useCase.execute(null as any, mockUserId)).rejects.toThrow(
        new NotFoundException('Announcement not found')
      );
    });

    it('should handle undefined announcement id', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(useCase.execute(undefined as any, mockUserId)).rejects.toThrow(
        new NotFoundException('Announcement not found')
      );
    });

    it('should handle empty user id', async () => {
      const validationError = new Error('Invalid user id');
      jest.spyOn(mockExistingAnnouncement, 'validateCanLeave').mockImplementation(() => {
        throw validationError;
      });
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);

      await expect(useCase.execute(mockAnnouncementId, '')).rejects.toThrow(validationError);
    });

    it('should properly filter out user from participant list', async () => {
      const announcementWithMultipleParticipants = new Announcement(
        mockAnnouncementId,
        'Test Announcement',
        'Test Description',
        5,
        Math.floor(Date.now() / 1000) + 3600,
        AnnouncementStatus.OPEN,
        [AnnouncementTag.COMPETITIVE],
        Math.floor(Date.now() / 1000),
        Math.floor(Date.now() / 1000),
        mockOwnerId,
        mockGameId,
        [mockUserId, 'user456', 'user789', mockUserId] // duplicate to test filtering
      );

      jest.spyOn(announcementWithMultipleParticipants, 'validateCanLeave').mockImplementation();
      jest
        .spyOn(announcementWithMultipleParticipants, 'ensureCorrectStatus')
        .mockReturnValue(false);
      mockRepository.findById.mockResolvedValue(announcementWithMultipleParticipants);
      mockRepository.removeParticipant.mockResolvedValue();
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      await useCase.execute(mockAnnouncementId, mockUserId);

      expect(announcementWithMultipleParticipants.participantIds).toEqual(['user456', 'user789']);
      expect(announcementWithMultipleParticipants.participantIds).not.toContain(mockUserId);
    });

    it('should handle announcement with no participants', async () => {
      const announcementNoParticipants = new Announcement(
        mockAnnouncementId,
        'Test Announcement',
        'Test Description',
        3,
        Math.floor(Date.now() / 1000) + 3600,
        AnnouncementStatus.OPEN,
        [AnnouncementTag.COMPETITIVE],
        Math.floor(Date.now() / 1000),
        Math.floor(Date.now() / 1000),
        mockOwnerId,
        mockGameId,
        []
      );

      jest.spyOn(announcementNoParticipants, 'validateCanLeave').mockImplementation();
      jest.spyOn(announcementNoParticipants, 'ensureCorrectStatus').mockReturnValue(false);
      mockRepository.findById.mockResolvedValue(announcementNoParticipants);
      mockRepository.removeParticipant.mockResolvedValue();
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      await useCase.execute(mockAnnouncementId, mockUserId);

      expect(announcementNoParticipants.participantIds).toEqual([]);
    });
  });
});
