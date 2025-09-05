import { Test, TestingModule } from '@nestjs/testing';
import { PostAnnouncementUseCase } from '../../../../../../src/modules/announcement/application/use-cases/post-announcement.use-case';
import {
  ANNOUNCEMENT_REPOSITORY,
  IAnnouncementRepository,
} from '../../../../../../src/modules/announcement/domain/ports/announcement.repository.interface';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../../../../../../src/modules/announcement/application/ports/announcement-query.handler';
import { CreateAnnouncementDto } from '../../../../../../src/modules/announcement/application/dto/create-announcement.dto';
import { Announcement } from '../../../../../../src/modules/announcement/domain/entities/announcement.entity';
import { CommonException } from '../../../../../../src/shared/domain/exceptions/common.exceptions';
import { AnnouncementException } from '../../../../../../src/modules/announcement/domain/exceptions/announcement.exceptions';
import { AnnouncementStatus, AnnouncementTag } from '../../../../../../../../shared/src';
import { AnnouncementWithRelationsDto } from '../../../../../../src/modules/announcement/application/dto/announcement-with-relations.dto';
import { DomainEventPublisher } from '../../../../../../src/shared/application/services/domain-event-publisher.service';

describe('PostAnnouncementUseCase', () => {
  let useCase: PostAnnouncementUseCase;
  let mockRepository: jest.Mocked<IAnnouncementRepository>;
  let mockQueryHandler: jest.Mocked<IAnnouncementQueryHandler>;
  let mockDomainEventPublisher: jest.Mocked<DomainEventPublisher>;

  const mockUserId = 'user123';
  const mockGameId = 'game456';
  const mockAnnouncementId = 'announcement789';

  const validCreateDto: CreateAnnouncementDto = {
    title: 'Looking for teammates',
    description: 'Need 2 more players for ranked match tonight',
    nbWantedPlayers: 3,
    sessionDate: Math.floor(Date.now() / 1000) + 3600, // 1 hour from now
    tags: [AnnouncementTag.COMPETITIVE],
    gameId: mockGameId,
    toDomain: jest.fn().mockReturnValue({
      title: 'Looking for teammates',
      description: 'Need 2 more players for ranked match tonight',
      nbWantedPlayers: 3,
      sessionDate: Math.floor(Date.now() / 1000) + 3600,
      tags: [AnnouncementTag.COMPETITIVE],
      gameId: mockGameId,
      status: AnnouncementStatus.OPEN,
    }),
  };

  const mockCreatedAnnouncement = new Announcement(
    mockAnnouncementId,
    'Looking for teammates',
    'Need 2 more players for ranked match tonight',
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
      title: 'Looking for teammates',
      description: 'Need 2 more players for ranked match tonight',
      nbWantedPlayers: 3,
      sessionDate: Math.floor(Date.now() / 1000) + 3600,
      status: AnnouncementStatus.OPEN,
      tags: [AnnouncementTag.COMPETITIVE],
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
        PostAnnouncementUseCase,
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

    useCase = module.get<PostAnnouncementUseCase>(PostAnnouncementUseCase);
    mockRepository = module.get(ANNOUNCEMENT_REPOSITORY);
    mockQueryHandler = module.get(ANNOUNCEMENT_QUERY_HANDLER);
    mockDomainEventPublisher = module.get(DomainEventPublisher);
  });

  describe('execute', () => {
    it('should successfully create an announcement when valid data is provided', async () => {
      mockRepository.hasActiveAnnouncementForGame.mockResolvedValue(false);
      mockRepository.create.mockResolvedValue(mockCreatedAnnouncement);
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(mockAnnouncementWithRelations);

      const result = await useCase.execute(validCreateDto, mockUserId);

      expect(mockRepository.hasActiveAnnouncementForGame).toHaveBeenCalledWith(
        mockUserId,
        mockGameId
      );
      expect(mockRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Looking for teammates',
          gameId: mockGameId,
          status: AnnouncementStatus.OPEN,
        }),
        mockUserId
      );
      expect(mockQueryHandler.findAnnouncementWithDetails).toHaveBeenCalledWith(
        mockAnnouncementId,
        mockUserId
      );
      expect(result).toEqual(mockAnnouncementWithRelations);
    });

    it('should throw CommonException when userId is empty', async () => {
      await expect(useCase.execute(validCreateDto, '')).rejects.toThrow(
        CommonException.invalidUserId()
      );
      await expect(useCase.execute(validCreateDto, '   ')).rejects.toThrow(
        CommonException.invalidUserId()
      );
    });

    it('should throw CommonException when userId is null or undefined', async () => {
      await expect(useCase.execute(validCreateDto, null as any)).rejects.toThrow(
        CommonException.invalidUserId()
      );
      await expect(useCase.execute(validCreateDto, undefined as any)).rejects.toThrow(
        CommonException.invalidUserId()
      );
    });

    it('should throw AnnouncementException when user already has active announcement for the game', async () => {
      mockRepository.hasActiveAnnouncementForGame.mockResolvedValue(true);

      await expect(useCase.execute(validCreateDto, mockUserId)).rejects.toThrow(
        AnnouncementException.existingActiveAnnouncement()
      );

      expect(mockRepository.hasActiveAnnouncementForGame).toHaveBeenCalledWith(
        mockUserId,
        mockGameId
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should throw AnnouncementException when title is too short', async () => {
      const invalidDto = {
        ...validCreateDto,
        toDomain: jest.fn().mockReturnValue({
          ...validCreateDto.toDomain(),
          title: 'Hi', // Too short
        }),
      };

      mockRepository.hasActiveAnnouncementForGame.mockResolvedValue(false);

      await expect(useCase.execute(invalidDto, mockUserId)).rejects.toThrow(
        AnnouncementException.titleTooShort(5)
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should throw AnnouncementException when session date is in the past', async () => {
      const invalidDto = {
        ...validCreateDto,
        toDomain: jest.fn().mockReturnValue({
          ...validCreateDto.toDomain(),
          sessionDate: Math.floor(Date.now() / 1000) - 3600, // 1 hour ago
        }),
      };

      mockRepository.hasActiveAnnouncementForGame.mockResolvedValue(false);

      await expect(useCase.execute(invalidDto, mockUserId)).rejects.toThrow(
        AnnouncementException.pastSessionDate()
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should throw CommonException when findAnnouncementWithDetails returns null', async () => {
      mockRepository.hasActiveAnnouncementForGame.mockResolvedValue(false);
      mockRepository.create.mockResolvedValue(mockCreatedAnnouncement);
      mockQueryHandler.findAnnouncementWithDetails.mockResolvedValue(null);

      await expect(useCase.execute(validCreateDto, mockUserId)).rejects.toThrow(
        CommonException.operationFailed(
          'create announcement',
          'failed to retrieve created announcement'
        )
      );

      expect(mockRepository.create).toHaveBeenCalled();
      expect(mockQueryHandler.findAnnouncementWithDetails).toHaveBeenCalledWith(
        mockAnnouncementId,
        mockUserId
      );
    });

    it('should handle repository errors gracefully', async () => {
      mockRepository.hasActiveAnnouncementForGame.mockRejectedValue(
        new Error('Database connection failed')
      );

      await expect(useCase.execute(validCreateDto, mockUserId)).rejects.toThrow(
        'Database connection failed'
      );
    });

    it('should handle query handler errors gracefully', async () => {
      mockRepository.hasActiveAnnouncementForGame.mockResolvedValue(false);
      mockRepository.create.mockResolvedValue(mockCreatedAnnouncement);
      mockQueryHandler.findAnnouncementWithDetails.mockRejectedValue(new Error('Query failed'));

      await expect(useCase.execute(validCreateDto, mockUserId)).rejects.toThrow('Query failed');
    });

    it('should validate all announcement fields through Announcement.create', async () => {
      const invalidDto = {
        ...validCreateDto,
        toDomain: jest.fn().mockReturnValue({
          ...validCreateDto.toDomain(),
          nbWantedPlayers: 0, // Invalid player count
        }),
      };

      mockRepository.hasActiveAnnouncementForGame.mockResolvedValue(false);

      await expect(useCase.execute(invalidDto, mockUserId)).rejects.toThrow(
        AnnouncementException.invalidPlayerCount()
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });
  });
});
