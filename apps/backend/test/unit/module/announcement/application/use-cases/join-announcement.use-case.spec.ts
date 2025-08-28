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

import { Test, TestingModule } from '@nestjs/testing';
import { JoinAnnouncementUseCase } from '../../../../../../src/modules/announcement/application/use-cases/join-announcement.use-case';
import {
  ANNOUNCEMENT_REPOSITORY,
  IAnnouncementRepository,
} from '../../../../../../src/modules/announcement/domain/ports/announcement.repository.interface';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../../../../../../src/modules/announcement/application/ports/announcement-query.handler';
import { Announcement } from '../../../../../../src/modules/announcement/domain/entities/announcement.entity';
import { AnnouncementWithRelationsDto } from '../../../../../../src/modules/announcement/application/dto/announcement-with-relations.dto';
import { NotFoundException } from '@nestjs/common';
import { AnnouncementStatus, AnnouncementTag } from '../../../../../../../../shared/src';
import { WebPushService } from '../../../../../../src/modules/notification/infrastructure/services/web-push.service';

describe('JoinAnnouncementUseCase', () => {
  let useCase: JoinAnnouncementUseCase;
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
    4,
    Math.floor(Date.now() / 1000) + 3600,
    AnnouncementStatus.OPEN,
    [AnnouncementTag.COMPETITIVE],
    Math.floor(Date.now() / 1000),
    Math.floor(Date.now() / 1000),
    mockOwnerId,
    mockGameId,
    ['participant1']
  );

  const mockAnnouncementWithRelations: AnnouncementWithRelationsDto = {
    announcement: {
      id: mockAnnouncementId,
      title: 'Test Announcement',
      description: 'Test Description',
      nbWantedPlayers: 4,
      sessionDate: Math.floor(Date.now() / 1000) + 3600,
      status: AnnouncementStatus.OPEN,
      tags: [AnnouncementTag.COMPETITIVE],
      createdAt: Math.floor(Date.now() / 1000),
      nbParticipants: 2,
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
        id: 'participant1',
        displayName: 'Participant1',
        avatarUrl: 'https://example.com/participant1.jpg',
        description: 'Participant 1 description',
        isStreamer: false,
      },
      {
        id: mockUserId,
        displayName: 'NewUser',
        avatarUrl: 'https://example.com/newuser.jpg',
        description: 'New user description',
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

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JoinAnnouncementUseCase,
        {
          provide: ANNOUNCEMENT_REPOSITORY,
          useValue: mockRepositoryValue,
        },
        {
          provide: ANNOUNCEMENT_QUERY_HANDLER,
          useValue: mockQueryHandlerValue,
        },
        WebPushService,
      ],
    }).compile();

    useCase = module.get<JoinAnnouncementUseCase>(JoinAnnouncementUseCase);
    mockRepository = module.get(ANNOUNCEMENT_REPOSITORY);
    mockQueryHandler = module.get(ANNOUNCEMENT_QUERY_HANDLER);
    mockWebPushService = module.get(WebPushService);
  });

  describe('execute', () => {
    it('should successfully add user to announcement', async () => {
      jest.spyOn(mockExistingAnnouncement, 'canAddParticipant').mockImplementation();
      jest.spyOn(mockExistingAnnouncement, 'ensureCorrectStatus').mockReturnValue(false);
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockRepository.addParticipant.mockResolvedValue();
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      const result = await useCase.execute(mockAnnouncementId, mockUserId);

      expect(mockRepository.findById).toHaveBeenCalledWith(mockAnnouncementId);
      expect(mockExistingAnnouncement.canAddParticipant).toHaveBeenCalledWith(mockUserId);
      expect(mockRepository.addParticipant).toHaveBeenCalledWith(mockUserId, mockAnnouncementId);
      expect(mockExistingAnnouncement.participantIds).toContain(mockUserId);
      expect(mockRepository.update).not.toHaveBeenCalled();
      expect(mockQueryHandler.findAnnouncementWithDetails).toHaveBeenCalledWith(
        mockAnnouncementId,
        mockUserId
      );
      expect(result).toEqual(mockAnnouncementWithRelations);
    });

    it('should update announcement status when ensureCorrectStatus returns true', async () => {
      jest.spyOn(mockExistingAnnouncement, 'canAddParticipant').mockImplementation();
      jest.spyOn(mockExistingAnnouncement, 'ensureCorrectStatus').mockReturnValue(true);
      mockExistingAnnouncement.status = AnnouncementStatus.FULL;
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockRepository.addParticipant.mockResolvedValue();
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
      expect(mockRepository.addParticipant).not.toHaveBeenCalled();
    });

    it('should propagate validation errors from canAddParticipant', async () => {
      const validationError = new Error('User already joined this announcement');
      jest.spyOn(mockExistingAnnouncement, 'canAddParticipant').mockImplementation(() => {
        throw validationError;
      });
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(
        validationError
      );

      expect(mockRepository.addParticipant).not.toHaveBeenCalled();
    });

    it('should handle repository findById errors', async () => {
      const repoError = new Error('Database connection failed');
      mockRepository.findById.mockRejectedValue(repoError);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(repoError);
    });

    it('should handle repository addParticipant errors', async () => {
      jest.spyOn(mockExistingAnnouncement, 'canAddParticipant').mockImplementation();
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      const addError = new Error('Add participant failed');
      mockRepository.addParticipant.mockRejectedValue(addError);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(addError);

      expect(mockRepository.addParticipant).toHaveBeenCalledWith(mockUserId, mockAnnouncementId);
    });

    it('should handle repository update errors when status changes', async () => {
      jest.spyOn(mockExistingAnnouncement, 'canAddParticipant').mockImplementation();
      jest.spyOn(mockExistingAnnouncement, 'ensureCorrectStatus').mockReturnValue(true);
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockRepository.addParticipant.mockResolvedValue();

      const updateError = new Error('Update failed');
      mockRepository.update.mockRejectedValue(updateError);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(updateError);
    });

    it('should handle query handler errors', async () => {
      jest.spyOn(mockExistingAnnouncement, 'canAddParticipant').mockImplementation();
      jest.spyOn(mockExistingAnnouncement, 'ensureCorrectStatus').mockReturnValue(false);
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockRepository.addParticipant.mockResolvedValue();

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
      jest.spyOn(mockExistingAnnouncement, 'canAddParticipant').mockImplementation(() => {
        throw validationError;
      });
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);

      await expect(useCase.execute(mockAnnouncementId, '')).rejects.toThrow(validationError);
    });

    it('should properly add user to participant list', async () => {
      const announcementWithParticipants = new Announcement(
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
        ['participant1', 'participant2']
      );

      jest.spyOn(announcementWithParticipants, 'canAddParticipant').mockImplementation();
      jest.spyOn(announcementWithParticipants, 'ensureCorrectStatus').mockReturnValue(false);
      mockRepository.findById.mockResolvedValue(announcementWithParticipants);
      mockRepository.addParticipant.mockResolvedValue();
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      await useCase.execute(mockAnnouncementId, mockUserId);

      expect(announcementWithParticipants.participantIds).toContain(mockUserId);
      expect(announcementWithParticipants.participantIds).toEqual([
        'participant1',
        'participant2',
        mockUserId,
      ]);
    });

    it('should handle announcement that becomes full after joining', async () => {
      const announcementNearFull = new Announcement(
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
        ['participant1', 'participant2']
      );

      jest.spyOn(announcementNearFull, 'canAddParticipant').mockImplementation();
      jest.spyOn(announcementNearFull, 'ensureCorrectStatus').mockReturnValue(true);
      announcementNearFull.status = AnnouncementStatus.FULL;

      mockRepository.findById.mockResolvedValue(announcementNearFull);
      mockRepository.addParticipant.mockResolvedValue();
      mockRepository.update.mockResolvedValue(announcementNearFull);
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      const result = await useCase.execute(mockAnnouncementId, mockUserId);

      expect(announcementNearFull.participantIds).toHaveLength(3);
      expect(mockRepository.update).toHaveBeenCalledWith(mockAnnouncementId, {
        status: AnnouncementStatus.FULL,
      });
      expect(result).toEqual(mockAnnouncementWithRelations);
    });

    it('should handle cancelled announcement', async () => {
      const cancelledAnnouncement = new Announcement(
        mockAnnouncementId,
        'Test Announcement',
        'Test Description',
        4,
        Math.floor(Date.now() / 1000) + 3600,
        AnnouncementStatus.CANCELLED,
        [AnnouncementTag.COMPETITIVE],
        Math.floor(Date.now() / 1000),
        Math.floor(Date.now() / 1000),
        mockOwnerId,
        mockGameId
      );

      const validationError = new Error('Cannot join cancelled announcement');
      jest.spyOn(cancelledAnnouncement, 'canAddParticipant').mockImplementation(() => {
        throw validationError;
      });
      mockRepository.findById.mockResolvedValue(cancelledAnnouncement);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(
        validationError
      );
    });

    it('should handle full announcement', async () => {
      const fullAnnouncement = new Announcement(
        mockAnnouncementId,
        'Test Announcement',
        'Test Description',
        2,
        Math.floor(Date.now() / 1000) + 3600,
        AnnouncementStatus.FULL,
        [AnnouncementTag.COMPETITIVE],
        Math.floor(Date.now() / 1000),
        Math.floor(Date.now() / 1000),
        mockOwnerId,
        mockGameId,
        ['participant1', 'participant2']
      );

      const validationError = new Error('Announcement is full');
      jest.spyOn(fullAnnouncement, 'canAddParticipant').mockImplementation(() => {
        throw validationError;
      });
      mockRepository.findById.mockResolvedValue(fullAnnouncement);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(
        validationError
      );
    });

    it('should validate that canAddParticipant is called before adding participant', async () => {
      const validationSpy = jest
        .spyOn(mockExistingAnnouncement, 'canAddParticipant')
        .mockImplementation();
      jest.spyOn(mockExistingAnnouncement, 'ensureCorrectStatus').mockReturnValue(false);
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockRepository.addParticipant.mockResolvedValue();
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      await useCase.execute(mockAnnouncementId, mockUserId);

      expect(validationSpy).toHaveBeenCalled();
      expect(validationSpy.mock.invocationCallOrder[0]).toBeLessThan(
        (mockRepository.addParticipant as jest.Mock).mock.invocationCallOrder[0]
      );
    });
  });
});
