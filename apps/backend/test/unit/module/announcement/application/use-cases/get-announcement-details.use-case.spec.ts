import { Test, TestingModule } from '@nestjs/testing';
import { GetAnnouncementDetailsUseCase } from '../../../../../../src/modules/announcement/application/use-cases/get-announcement-details.use-case';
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

describe('GetAnnouncementDetailsUseCase', () => {
  let useCase: GetAnnouncementDetailsUseCase;
  let mockRepository: jest.Mocked<IAnnouncementRepository>;
  let mockQueryHandler: jest.Mocked<IAnnouncementQueryHandler>;

  const mockAnnouncementId = 'announcement123';
  const mockUserId = 'user456';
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
    mockGameId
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
      canJoin: true,
      canLeave: false,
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
      igdbId: 1,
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
        id: 'participant2',
        displayName: 'Participant2',
        avatarUrl: 'https://example.com/participant2.jpg',
        description: 'Participant 2 description',
        isStreamer: true,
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
        GetAnnouncementDetailsUseCase,
        {
          provide: ANNOUNCEMENT_REPOSITORY,
          useValue: mockRepositoryValue,
        },
        {
          provide: ANNOUNCEMENT_QUERY_HANDLER,
          useValue: mockQueryHandlerValue,
        },
      ],
    }).compile();

    useCase = module.get<GetAnnouncementDetailsUseCase>(GetAnnouncementDetailsUseCase);
    mockRepository = module.get(ANNOUNCEMENT_REPOSITORY);
    mockQueryHandler = module.get(ANNOUNCEMENT_QUERY_HANDLER);
  });

  describe('execute', () => {
    it('should return announcement details when announcement exists and user id is provided', async () => {
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      const result = await useCase.execute(mockAnnouncementId, mockUserId);

      expect(mockRepository.findById).toHaveBeenCalledWith(mockAnnouncementId);
      expect(mockQueryHandler.findAnnouncementWithDetails).toHaveBeenCalledWith(
        mockAnnouncementId,
        mockUserId
      );
      expect(result).toEqual(mockAnnouncementWithRelations);
    });

    it('should return announcement details when announcement exists and no user id is provided', async () => {
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      const result = await useCase.execute(mockAnnouncementId);

      expect(mockRepository.findById).toHaveBeenCalledWith(mockAnnouncementId);
      expect(mockQueryHandler.findAnnouncementWithDetails).toHaveBeenCalledWith(
        mockAnnouncementId,
        undefined
      );
      expect(result).toEqual(mockAnnouncementWithRelations);
    });

    it('should throw NotFoundException when announcement does not exist', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(
        new NotFoundException('Announcement not found')
      );

      expect(mockRepository.findById).toHaveBeenCalledWith(mockAnnouncementId);
      expect(mockQueryHandler.findAnnouncementWithDetails).not.toHaveBeenCalled();
    });

    it('should handle repository findById errors', async () => {
      const repoError = new Error('Database connection failed');
      mockRepository.findById.mockRejectedValue(repoError);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(repoError);
    });

    it('should handle query handler errors', async () => {
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);

      const queryError = new Error('Query failed');
      mockQueryHandler.findAnnouncementWithDetails.mockRejectedValue(queryError);

      await expect(useCase.execute(mockAnnouncementId, mockUserId)).rejects.toThrow(queryError);

      expect(mockQueryHandler.findAnnouncementWithDetails).toHaveBeenCalledWith(
        mockAnnouncementId,
        mockUserId
      );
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
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      const result = await useCase.execute(mockAnnouncementId, '');

      expect(mockQueryHandler.findAnnouncementWithDetails).toHaveBeenCalledWith(
        mockAnnouncementId,
        ''
      );
      expect(result).toEqual(mockAnnouncementWithRelations);
    });

    it('should handle null user id', async () => {
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      const result = await useCase.execute(mockAnnouncementId, null);

      expect(mockQueryHandler.findAnnouncementWithDetails).toHaveBeenCalledWith(
        mockAnnouncementId,
        null
      );
      expect(result).toEqual(mockAnnouncementWithRelations);
    });

    it('should handle undefined user id', async () => {
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      const result = await useCase.execute(mockAnnouncementId, undefined);

      expect(mockQueryHandler.findAnnouncementWithDetails).toHaveBeenCalledWith(
        mockAnnouncementId,
        undefined
      );
      expect(result).toEqual(mockAnnouncementWithRelations);
    });

    it('should validate existence before querying details', async () => {
      mockRepository.findById.mockResolvedValue(mockExistingAnnouncement);
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      await useCase.execute(mockAnnouncementId, mockUserId);

      const findByIdOrder = mockRepository.findById.mock.invocationCallOrder[0];
      const queryDetailsOrder =
        mockQueryHandler.findAnnouncementWithDetails.mock.invocationCallOrder[0];

      expect(findByIdOrder).toBeLessThan(queryDetailsOrder);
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

      mockRepository.findById.mockResolvedValue(cancelledAnnouncement);
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      const result = await useCase.execute(mockAnnouncementId, mockUserId);

      expect(result).toEqual(mockAnnouncementWithRelations);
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

      mockRepository.findById.mockResolvedValue(fullAnnouncement);
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      const result = await useCase.execute(mockAnnouncementId, mockUserId);

      expect(result).toEqual(mockAnnouncementWithRelations);
    });

    it('should handle announcement with many participants', async () => {
      const announcementWithManyParticipants = new Announcement(
        mockAnnouncementId,
        'Test Announcement',
        'Test Description',
        10,
        Math.floor(Date.now() / 1000) + 3600,
        AnnouncementStatus.OPEN,
        [AnnouncementTag.COMPETITIVE],
        Math.floor(Date.now() / 1000),
        Math.floor(Date.now() / 1000),
        mockOwnerId,
        mockGameId,
        Array(8)
          .fill(0)
          .map((_, i) => `participant${i + 1}`)
      );

      const detailsWithManyParticipants: AnnouncementWithRelationsDto = {
        ...mockAnnouncementWithRelations,
        participants: Array(8)
          .fill(0)
          .map((_, i) => ({
            id: `participant${i + 1}`,
            displayName: `Participant${i + 1}`,
            avatarUrl: `https://example.com/participant${i + 1}.jpg`,
            description: `Participant ${i + 1} description`,
            isStreamer: i % 2 === 0,
          })),
      };

      mockRepository.findById.mockResolvedValue(announcementWithManyParticipants);
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(detailsWithManyParticipants);

      const result = await useCase.execute(mockAnnouncementId, mockUserId);

      expect(result).toEqual(detailsWithManyParticipants);
      expect(result.participants).toHaveLength(8);
    });
  });
});
