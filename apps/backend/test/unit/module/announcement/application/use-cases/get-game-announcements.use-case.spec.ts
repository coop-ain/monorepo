import { Test, TestingModule } from '@nestjs/testing';
import { GetGameAnnouncementsUseCase } from '../../../../../../src/modules/announcement/application/use-cases/get-game-announcements.use-case';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../../../../../../src/modules/announcement/application/ports/announcement-query.handler';
import { AnnouncementFiltersDto } from '../../../../../../src/modules/announcement/application/dto/announcement-filters.dto';
import { AnnouncementLightDto } from '../../../../../../src/modules/announcement/application/dto/announcement-light.dto';
import { PaginationResponseDto } from '../../../../../../src/shared/application/dto/pagination-response.dto';
import { AnnouncementStatus, AnnouncementTag } from '../../../../../../../../shared/src';

describe('GetGameAnnouncementsUseCase', () => {
  let useCase: GetGameAnnouncementsUseCase;
  let mockQueryHandler: jest.Mocked<IAnnouncementQueryHandler>;

  const mockGameId = 'game123';
  const mockUserId = 'user456';

  const mockAnnouncementLight: AnnouncementLightDto = {
    id: 'announcement123',
    title: 'Test Announcement',
    owner: {
      id: 'owner123',
      displayName: 'OwnerUser',
      avatarUrl: 'https://example.com/avatar.jpg',
      description: 'Owner description',
      isStreamer: false,
    },
    nbWantedPlayers: 4,
    sessionDate: Math.floor(Date.now() / 1000) + 3600,
    status: AnnouncementStatus.OPEN,
    tags: [AnnouncementTag.COMPETITIVE],
    nbParticipants: 2,
    gameName: 'Test Game',
  };

  const mockPaginationResponse: PaginationResponseDto<AnnouncementLightDto> = {
    data: [mockAnnouncementLight],
    total: 1,
    page: 1,
    limit: 20,
    offset: 0,
    totalPages: 1,
    hasMore: false,
  };

  const defaultFilters: AnnouncementFiltersDto = {
    limit: 20,
    offset: 0,
  };

  beforeEach(async () => {
    const mockQueryHandlerValue: jest.Mocked<IAnnouncementQueryHandler> = {
      findAnnouncementWithDetails: jest.fn(),
      findGameAnnouncements: jest.fn(),
      findUserJoinedAnnouncements: jest.fn(),
      findUserPostedAnnouncements: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetGameAnnouncementsUseCase,
        {
          provide: ANNOUNCEMENT_QUERY_HANDLER,
          useValue: mockQueryHandlerValue,
        },
      ],
    }).compile();

    useCase = module.get<GetGameAnnouncementsUseCase>(GetGameAnnouncementsUseCase);
    mockQueryHandler = module.get(ANNOUNCEMENT_QUERY_HANDLER);
  });

  describe('execute', () => {
    it('should return paginated announcements for a game', async () => {
      mockQueryHandler.findGameAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(mockGameId, defaultFilters);

      expect(mockQueryHandler.findGameAnnouncements).toHaveBeenCalledWith(
        mockGameId,
        defaultFilters,
        undefined
      );
      expect(result).toEqual(mockPaginationResponse);
    });

    it('should pass current user id when provided', async () => {
      mockQueryHandler.findGameAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(mockGameId, defaultFilters, mockUserId);

      expect(mockQueryHandler.findGameAnnouncements).toHaveBeenCalledWith(
        mockGameId,
        defaultFilters,
        mockUserId
      );
      expect(result).toEqual(mockPaginationResponse);
    });

    it('should handle filters with tags', async () => {
      const filtersWithTags: AnnouncementFiltersDto = {
        ...defaultFilters,
        tags: [AnnouncementTag.COMPETITIVE, AnnouncementTag.CASUAL],
      };
      mockQueryHandler.findGameAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(mockGameId, filtersWithTags, mockUserId);

      expect(mockQueryHandler.findGameAnnouncements).toHaveBeenCalledWith(
        mockGameId,
        filtersWithTags,
        mockUserId
      );
      expect(result).toEqual(mockPaginationResponse);
    });

    it('should handle filters with statuses', async () => {
      const filtersWithStatuses: AnnouncementFiltersDto = {
        ...defaultFilters,
        statuses: [AnnouncementStatus.OPEN, AnnouncementStatus.FULL],
      };
      mockQueryHandler.findGameAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(mockGameId, filtersWithStatuses, mockUserId);

      expect(mockQueryHandler.findGameAnnouncements).toHaveBeenCalledWith(
        mockGameId,
        filtersWithStatuses,
        mockUserId
      );
      expect(result).toEqual(mockPaginationResponse);
    });

    it('should handle filters with search term', async () => {
      const filtersWithSearch: AnnouncementFiltersDto = {
        ...defaultFilters,
        search: 'competitive match',
      };
      mockQueryHandler.findGameAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(mockGameId, filtersWithSearch, mockUserId);

      expect(mockQueryHandler.findGameAnnouncements).toHaveBeenCalledWith(
        mockGameId,
        filtersWithSearch,
        mockUserId
      );
      expect(result).toEqual(mockPaginationResponse);
    });

    it('should handle filters with sorting', async () => {
      const filtersWithSorting: AnnouncementFiltersDto = {
        ...defaultFilters,
        sortBy: 'sessionDate',
        sortDirection: 'desc',
      };
      mockQueryHandler.findGameAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(mockGameId, filtersWithSorting, mockUserId);

      expect(mockQueryHandler.findGameAnnouncements).toHaveBeenCalledWith(
        mockGameId,
        filtersWithSorting,
        mockUserId
      );
      expect(result).toEqual(mockPaginationResponse);
    });

    it('should handle custom pagination', async () => {
      const customPaginationFilters: AnnouncementFiltersDto = {
        limit: 10,
        offset: 30,
      };
      mockQueryHandler.findGameAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(mockGameId, customPaginationFilters, mockUserId);

      expect(mockQueryHandler.findGameAnnouncements).toHaveBeenCalledWith(
        mockGameId,
        customPaginationFilters,
        mockUserId
      );
      expect(result).toEqual(mockPaginationResponse);
    });

    it('should handle empty results', async () => {
      const emptyResponse: PaginationResponseDto<AnnouncementLightDto> = {
        data: [],
        total: 0,
        page: 1,
        limit: 20,
        offset: 0,
        totalPages: 0,
        hasMore: false,
      };
      mockQueryHandler.findGameAnnouncements.mockResolvedValue(emptyResponse);

      const result = await useCase.execute(mockGameId, defaultFilters);

      expect(result).toEqual(emptyResponse);
      expect(result.data).toHaveLength(0);
    });

    it('should handle query handler errors', async () => {
      const queryError = new Error('Database query failed');
      mockQueryHandler.findGameAnnouncements.mockRejectedValue(queryError);

      await expect(useCase.execute(mockGameId, defaultFilters)).rejects.toThrow(queryError);
    });

    it('should handle empty game id', async () => {
      mockQueryHandler.findGameAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute('', defaultFilters);

      expect(mockQueryHandler.findGameAnnouncements).toHaveBeenCalledWith(
        '',
        defaultFilters,
        undefined
      );
      expect(result).toEqual(mockPaginationResponse);
    });

    it('should handle null game id', async () => {
      mockQueryHandler.findGameAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(null as any, defaultFilters);

      expect(mockQueryHandler.findGameAnnouncements).toHaveBeenCalledWith(
        null,
        defaultFilters,
        undefined
      );
    });

    it('should handle undefined game id', async () => {
      mockQueryHandler.findGameAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(undefined as any, defaultFilters);

      expect(mockQueryHandler.findGameAnnouncements).toHaveBeenCalledWith(
        undefined,
        defaultFilters,
        undefined
      );
    });

    it('should handle empty current user id', async () => {
      mockQueryHandler.findGameAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(mockGameId, defaultFilters, '');

      expect(mockQueryHandler.findGameAnnouncements).toHaveBeenCalledWith(
        mockGameId,
        defaultFilters,
        ''
      );
      expect(result).toEqual(mockPaginationResponse);
    });

    it('should handle all filter options combined', async () => {
      const complexFilters: AnnouncementFiltersDto = {
        limit: 15,
        offset: 10,
        tags: [AnnouncementTag.COMPETITIVE],
        statuses: [AnnouncementStatus.OPEN],
        search: 'looking for players',
        sortBy: 'createdAt',
        sortDirection: 'asc',
      };
      mockQueryHandler.findGameAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(mockGameId, complexFilters, mockUserId);

      expect(mockQueryHandler.findGameAnnouncements).toHaveBeenCalledWith(
        mockGameId,
        complexFilters,
        mockUserId
      );
      expect(result).toEqual(mockPaginationResponse);
    });

    it('should handle large pagination response', async () => {
      const largeResponse: PaginationResponseDto<AnnouncementLightDto> = {
        data: Array(100).fill(mockAnnouncementLight),
        total: 500,
        page: 3,
        limit: 100,
        offset: 200,
        totalPages: 5,
        hasMore: true,
      };
      mockQueryHandler.findGameAnnouncements.mockResolvedValue(largeResponse);

      const result = await useCase.execute(mockGameId, { limit: 100, offset: 200 });

      expect(result).toEqual(largeResponse);
      expect(result.data).toHaveLength(100);
      expect(result.hasMore).toBe(true);
    });
  });
});
