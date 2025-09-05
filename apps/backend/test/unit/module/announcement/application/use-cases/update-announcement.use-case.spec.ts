import { Test, TestingModule } from '@nestjs/testing';
import { UpdateAnnouncementUseCase } from '../../../../../../src/modules/announcement/application/use-cases/update-announcement.use-case';
import {
  ANNOUNCEMENT_REPOSITORY,
  IAnnouncementRepository,
} from '../../../../../../src/modules/announcement/domain/ports/announcement.repository.interface';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../../../../../../src/modules/announcement/application/ports/announcement-query.handler';
import { UpdateAnnouncementDto } from '../../../../../../src/modules/announcement/application/dto/update-announcement.dto';
import { Announcement } from '../../../../../../src/modules/announcement/domain/entities/announcement.entity';
import { AnnouncementStatus, AnnouncementTag } from '../../../../../../../../shared/src';
import { AnnouncementWithRelationsDto } from '../../../../../../src/modules/announcement/application/dto/announcement-with-relations.dto';
import { NotFoundException } from '@nestjs/common';
import { DomainEventPublisher } from '../../../../../../src/shared/application/services/domain-event-publisher.service';

describe('UpdateAnnouncementUseCase', () => {
  let useCase: UpdateAnnouncementUseCase;
  let mockRepository: jest.Mocked<IAnnouncementRepository>;
  let mockQueryHandler: jest.Mocked<IAnnouncementQueryHandler>;
  let mockDomainEventPublisher: jest.Mocked<DomainEventPublisher>;

  const mockUserId = 'user123';
  const mockAnnouncementId = 'announcement456';
  const mockGameId = 'game789';

  const mockExistingAnnouncement = new Announcement(
    mockAnnouncementId,
    'Original Title',
    'Original Description',
    3,
    Math.floor(Date.now() / 1000) + 3600,
    AnnouncementStatus.OPEN,
    [AnnouncementTag.COMPETITIVE],
    Math.floor(Date.now() / 1000),
    Math.floor(Date.now() / 1000),
    mockUserId,
    mockGameId
  );

  const mockUpdatedAnnouncement = new Announcement(
    mockAnnouncementId,
    'Updated Title',
    'Updated Description',
    4,
    Math.floor(Date.now() / 1000) + 7200,
    AnnouncementStatus.OPEN,
    [AnnouncementTag.CASUAL],
    Math.floor(Date.now() / 1000),
    Math.floor(Date.now() / 1000),
    mockUserId,
    mockGameId
  );

  const mockAnnouncementWithRelations: AnnouncementWithRelationsDto = {
    announcement: {
      id: mockAnnouncementId,
      title: 'Updated Title',
      description: 'Updated Description',
      nbWantedPlayers: 4,
      sessionDate: Math.floor(Date.now() / 1000) + 7200,
      status: AnnouncementStatus.OPEN,
      tags: [AnnouncementTag.CASUAL],
      createdAt: Math.floor(Date.now() / 1000),
      nbParticipants: 0,
      estimatedDuration: undefined,
      canJoin: true,
      canLeave: false,
      canEdit: true,
      canCancel: true,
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

  const validUpdateDto: UpdateAnnouncementDto = {
    title: 'Updated Title',
    description: 'Updated Description with more content',
    nbWantedPlayers: 4,
    sessionDate: Math.floor(Date.now() / 1000) + 7200,
    tags: [AnnouncementTag.CASUAL],
    toDomain: jest.fn().mockReturnValue({
      title: 'Updated Title',
      description: 'Updated Description with more content',
      nbWantedPlayers: 4,
      sessionDate: Math.floor(Date.now() / 1000) + 7200,
      tags: [AnnouncementTag.CASUAL],
    }),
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
        UpdateAnnouncementUseCase,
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

    useCase = module.get<UpdateAnnouncementUseCase>(UpdateAnnouncementUseCase);
    mockRepository = module.get(ANNOUNCEMENT_REPOSITORY);
    mockQueryHandler = module.get(ANNOUNCEMENT_QUERY_HANDLER);
    mockDomainEventPublisher = module.get(DomainEventPublisher);
  });

  describe('execute', () => {
    it('should successfully update an announcement when valid data is provided', async () => {
      jest.spyOn(mockExistingAnnouncement, 'validateUpdate').mockImplementation();
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockRepository.update.mockResolvedValue(mockUpdatedAnnouncement);
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      const result = await useCase.execute(mockAnnouncementId, validUpdateDto, mockUserId);

      expect(mockRepository.findById).toHaveBeenCalledWith(mockAnnouncementId);
      expect(mockExistingAnnouncement.validateUpdate).toHaveBeenCalledWith(
        validUpdateDto,
        mockUserId
      );
      expect(mockRepository.update).toHaveBeenCalledWith(mockAnnouncementId, validUpdateDto);
      expect(mockQueryHandler.findAnnouncementWithDetails).toHaveBeenCalledWith(
        mockUpdatedAnnouncement.id,
        mockUserId
      );
      expect(result).toEqual(mockAnnouncementWithRelations);
    });

    it('should throw NotFoundException when announcement does not exist', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(useCase.execute(mockAnnouncementId, validUpdateDto, mockUserId)).rejects.toThrow(
        new NotFoundException('Announcement not found')
      );

      expect(mockRepository.findById).toHaveBeenCalledWith(mockAnnouncementId);
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('should propagate validation errors from validateUpdate', async () => {
      const validationError = new Error('Cannot update other user announcement');
      jest.spyOn(mockExistingAnnouncement, 'validateUpdate').mockImplementation(() => {
        throw validationError;
      });
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);

      await expect(useCase.execute(mockAnnouncementId, validUpdateDto, mockUserId)).rejects.toThrow(
        validationError
      );

      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('should handle repository findById errors', async () => {
      const repoError = new Error('Database connection failed');
      mockRepository.findById.mockRejectedValue(repoError);

      await expect(useCase.execute(mockAnnouncementId, validUpdateDto, mockUserId)).rejects.toThrow(
        repoError
      );
    });

    it('should handle repository update errors', async () => {
      jest.spyOn(mockExistingAnnouncement, 'validateUpdate').mockImplementation();
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);

      const updateError = new Error('Update failed');
      mockRepository.update.mockRejectedValue(updateError);

      await expect(useCase.execute(mockAnnouncementId, validUpdateDto, mockUserId)).rejects.toThrow(
        updateError
      );

      expect(mockRepository.update).toHaveBeenCalledWith(mockAnnouncementId, validUpdateDto);
    });

    it('should handle query handler errors', async () => {
      jest.spyOn(mockExistingAnnouncement, 'validateUpdate').mockImplementation();
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockRepository.update.mockResolvedValue(mockUpdatedAnnouncement);

      const queryError = new Error('Query failed');
      mockQueryHandler.findAnnouncementWithDetails.mockRejectedValue(queryError);

      await expect(useCase.execute(mockAnnouncementId, validUpdateDto, mockUserId)).rejects.toThrow(
        queryError
      );
    });

    it('should handle empty announcement id', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(useCase.execute('', validUpdateDto, mockUserId)).rejects.toThrow(
        new NotFoundException('Announcement not found')
      );

      expect(mockRepository.findById).toHaveBeenCalledWith('');
    });

    it('should handle null announcement id', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(useCase.execute(null as any, validUpdateDto, mockUserId)).rejects.toThrow(
        new NotFoundException('Announcement not found')
      );
    });

    it('should handle undefined announcement id', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(useCase.execute(undefined as any, validUpdateDto, mockUserId)).rejects.toThrow(
        new NotFoundException('Announcement not found')
      );
    });

    it('should handle empty user id', async () => {
      const validationError = new Error('Invalid user id');
      jest.spyOn(mockExistingAnnouncement, 'validateUpdate').mockImplementation(() => {
        throw validationError;
      });
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);

      await expect(useCase.execute(mockAnnouncementId, validUpdateDto, '')).rejects.toThrow(
        validationError
      );
    });

    it('should handle partial update data', async () => {
      const partialUpdateDto: UpdateAnnouncementDto = {
        title: 'Only Title Updated',
        toDomain: jest.fn().mockReturnValue({
          title: 'Only Title Updated',
        }),
      };

      jest.spyOn(mockExistingAnnouncement, 'validateUpdate').mockImplementation();
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockRepository.update.mockResolvedValue(mockUpdatedAnnouncement);
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      const result = await useCase.execute(mockAnnouncementId, partialUpdateDto, mockUserId);

      expect(mockRepository.update).toHaveBeenCalledWith(mockAnnouncementId, partialUpdateDto);
      expect(result).toEqual(mockAnnouncementWithRelations);
    });

    it('should handle empty update data', async () => {
      const emptyUpdateDto: UpdateAnnouncementDto = {
        toDomain: jest.fn().mockReturnValue({}),
      };

      jest.spyOn(mockExistingAnnouncement, 'validateUpdate').mockImplementation();
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockRepository.update.mockResolvedValue(mockUpdatedAnnouncement);
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      const result = await useCase.execute(mockAnnouncementId, emptyUpdateDto, mockUserId);

      expect(mockRepository.update).toHaveBeenCalledWith(mockAnnouncementId, emptyUpdateDto);
      expect(result).toEqual(mockAnnouncementWithRelations);
    });
  });
});
