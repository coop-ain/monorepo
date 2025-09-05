import { Test, TestingModule } from '@nestjs/testing';
import { CancelAnnouncementUseCase } from '../../../../../../src/modules/announcement/application/use-cases/cancel-announcement.use-case';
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
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { AnnouncementStatus, AnnouncementTag } from '../../../../../../../../shared/src';
import { DomainEventPublisher } from '../../../../../../src/shared/application/services/domain-event-publisher.service';

describe('CancelAnnouncementUseCase', () => {
  let useCase: CancelAnnouncementUseCase;
  let mockRepository: jest.Mocked<IAnnouncementRepository>;
  let mockQueryHandler: jest.Mocked<IAnnouncementQueryHandler>;
  let mockDomainEventPublisher: jest.Mocked<DomainEventPublisher>;

  const mockUserId = 'user123';
  const mockAnnouncementId = 'announcement456';
  const mockGameId = 'game789';
  const mockOtherUserId = 'otherUser123';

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
    mockUserId,
    mockGameId
  );

  const mockAnnouncementWithRelations: AnnouncementWithRelationsDto = {
    announcement: {
      id: mockAnnouncementId,
      title: 'Test Announcement',
      description: 'Test Description',
      nbWantedPlayers: 3,
      sessionDate: Math.floor(Date.now() / 1000) + 3600,
      status: AnnouncementStatus.CANCELLED,
      tags: [AnnouncementTag.COMPETITIVE],
      createdAt: Math.floor(Date.now() / 1000),
      nbParticipants: 0,
      estimatedDuration: undefined,
      canJoin: false,
      canLeave: false,
      canEdit: false,
      canCancel: false,
      isStartingSoon: false,
    },
    owner: {
      id: mockUserId,
      displayName: 'TestUser',
      avatarUrl: 'https://example.com/avatar.jpg',
      description: 'Test user description',
      isStreamer: false,
    },
    game: {
      id: mockGameId,
      igdbId: 1,
      name: 'Test Game',
      coverUrl: 'https://example.com/cover.jpg',
    },
    participants: [],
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
        CancelAnnouncementUseCase,
        {
          provide: ANNOUNCEMENT_REPOSITORY,
          useValue: mockRepositoryValue,
        },
        {
          provide: ANNOUNCEMENT_QUERY_HANDLER,
          useValue: mockQueryHandlerValue,
        },
        {
          provide: DomainEventPublisher,
          useValue: {
            publishEventsFromAggregate: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    useCase = module.get<CancelAnnouncementUseCase>(CancelAnnouncementUseCase);
    mockRepository = module.get(ANNOUNCEMENT_REPOSITORY);
    mockQueryHandler = module.get(ANNOUNCEMENT_QUERY_HANDLER);
    mockDomainEventPublisher = module.get(DomainEventPublisher);
  });

  describe('execute', () => {
    it('should successfully cancel an announcement when user is the owner', async () => {
      jest.spyOn(mockExistingAnnouncement, 'validateCanBeCancelled').mockReturnValue(true);
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockRepository.update.mockResolvedValue(mockExistingAnnouncement);
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      const result = await useCase.execute(mockAnnouncementId, mockUserId);

      expect(mockRepository.findById).toHaveBeenCalledWith(mockAnnouncementId);
      expect(mockExistingAnnouncement.validateCanBeCancelled).toHaveBeenCalledWith(mockUserId);
      expect(mockRepository.update).toHaveBeenCalledWith(mockAnnouncementId, {
        status: AnnouncementStatus.CANCELLED,
      });
      expect(mockQueryHandler.findAnnouncementWithDetails).toHaveBeenCalledWith(
        mockAnnouncementId,
        mockUserId
      );
      expect(result).toEqual(mockAnnouncementWithRelations);
    });

    it('should throw NotFoundException when announcement does not exist', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(
        new NotFoundException('Announcement not found')
      );

      expect(mockRepository.findById).toHaveBeenCalledWith(mockAnnouncementId);
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('should throw ForbiddenException when user cannot cancel announcement', async () => {
      jest.spyOn(mockExistingAnnouncement, 'validateCanBeCancelled').mockReturnValue(false);
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);

      await expect(useCase.execute(mockAnnouncementId, mockOtherUserId)).rejects.toThrow(
        new ForbiddenException('This announcement cannot be cancelled')
      );

      expect(mockExistingAnnouncement.validateCanBeCancelled).toHaveBeenCalledWith(mockOtherUserId);
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('should handle repository findById errors', async () => {
      const repoError = new Error('Database connection failed');
      mockRepository.findById.mockRejectedValue(repoError);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(repoError);
    });

    it('should handle repository update errors', async () => {
      jest.spyOn(mockExistingAnnouncement, 'validateCanBeCancelled').mockReturnValue(true);
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);

      const updateError = new Error('Update failed');
      mockRepository.update.mockRejectedValue(updateError);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(updateError);

      expect(mockRepository.update).toHaveBeenCalledWith(mockAnnouncementId, {
        status: AnnouncementStatus.CANCELLED,
      });
    });

    it('should handle query handler errors', async () => {
      jest.spyOn(mockExistingAnnouncement, 'validateCanBeCancelled').mockReturnValue(true);
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockRepository.update.mockResolvedValue(mockExistingAnnouncement);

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
      jest.spyOn(mockExistingAnnouncement, 'validateCanBeCancelled').mockReturnValue(false);
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);

      await expect(useCase.execute(mockAnnouncementId, '')).rejects.toThrow(
        new ForbiddenException('This announcement cannot be cancelled')
      );
    });

    it('should handle null user id', async () => {
      jest.spyOn(mockExistingAnnouncement, 'validateCanBeCancelled').mockReturnValue(false);
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);

      await expect(useCase.execute(mockAnnouncementId, null as any)).rejects.toThrow(
        new ForbiddenException('This announcement cannot be cancelled')
      );
    });

    it('should handle undefined user id', async () => {
      jest.spyOn(mockExistingAnnouncement, 'validateCanBeCancelled').mockReturnValue(false);
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);

      await expect(useCase.execute(mockAnnouncementId, undefined as any)).rejects.toThrow(
        new ForbiddenException('This announcement cannot be cancelled')
      );
    });

    it('should handle already cancelled announcement', async () => {
      const cancelledAnnouncement = new Announcement(
        mockAnnouncementId,
        'Test Announcement',
        'Test Description',
        3,
        Math.floor(Date.now() / 1000) + 3600,
        AnnouncementStatus.CANCELLED,
        [AnnouncementTag.COMPETITIVE],
        Math.floor(Date.now() / 1000),
        Math.floor(Date.now() / 1000),
        mockUserId,
        mockGameId
      );

      jest.spyOn(cancelledAnnouncement, 'validateCanBeCancelled').mockReturnValue(false);
      mockRepository.findById.mockResolvedValue(cancelledAnnouncement);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(
        new ForbiddenException('This announcement cannot be cancelled')
      );
    });

    it('should handle completed announcement', async () => {
      const completedAnnouncement = new Announcement(
        mockAnnouncementId,
        'Test Announcement',
        'Test Description',
        3,
        Math.floor(Date.now() / 1000) - 3600,
        AnnouncementStatus.CLOSED,
        [AnnouncementTag.COMPETITIVE],
        Math.floor(Date.now() / 1000),
        Math.floor(Date.now() / 1000),
        mockUserId,
        mockGameId
      );

      jest.spyOn(completedAnnouncement, 'validateCanBeCancelled').mockReturnValue(false);
      mockRepository.findById.mockResolvedValue(completedAnnouncement);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(
        new ForbiddenException('This announcement cannot be cancelled')
      );
    });

    it('should validate that validateCanBeCancelled is called before update', async () => {
      const validationSpy = jest
        .spyOn(mockExistingAnnouncement, 'validateCanBeCancelled')
        .mockReturnValue(true);
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockRepository.update.mockResolvedValue(mockExistingAnnouncement);
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      await useCase.execute(mockAnnouncementId, mockUserId);

      expect(validationSpy).toHaveBeenCalled();
      expect(validationSpy.mock.invocationCallOrder[0]).toBeLessThan(
        (mockRepository.update as jest.Mock).mock.invocationCallOrder[0]
      );
    });
  });
});
