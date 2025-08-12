import { Test, TestingModule } from '@nestjs/testing';
import { GetMyPostedAnnouncementsUseCase } from '../../../../../../src/modules/announcement/application/use-cases/get-my-posted-announcements.use-case';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../../../../../../src/modules/announcement/application/ports/announcement-query.handler';
import { AnnouncementFiltersDto } from '../../../../../../src/modules/announcement/application/dto/announcement-filters.dto';
import { AnnouncementLightDto } from '../../../../../../src/modules/announcement/application/dto/announcement-light.dto';
import { PaginationResponseDto } from '../../../../../../src/shared/application/dto/pagination-response.dto';
import { AnnouncementStatus, AnnouncementTag } from '../../../../../../../../shared/src';

describe('GetMyPostedAnnouncementsUseCase', () => {
  let useCase: GetMyPostedAnnouncementsUseCase;
  let mockQueryHandler: jest.Mocked<IAnnouncementQueryHandler>;

  const mockUserId = 'user123';

  const mockAnnouncementLight: AnnouncementLightDto = {
    id: 'announcement456',
    title: 'My Posted Announcement',
    owner: {
      id: mockUserId,
      displayName: 'TestUser',
      avatarUrl: 'https://example.com/avatar.jpg',
      description: 'Test user description',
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
        GetMyPostedAnnouncementsUseCase,
        {
          provide: ANNOUNCEMENT_QUERY_HANDLER,
          useValue: mockQueryHandlerValue,
        },
      ],
    }).compile();

    useCase = module.get<GetMyPostedAnnouncementsUseCase>(GetMyPostedAnnouncementsUseCase);
    mockQueryHandler = module.get(ANNOUNCEMENT_QUERY_HANDLER);
  });

  describe('execute', () => {
    it('should return paginated posted announcements for user', async () => {
      mockQueryHandler.findUserPostedAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(mockUserId, defaultFilters);

      expect(mockQueryHandler.findUserPostedAnnouncements).toHaveBeenCalledWith(
        mockUserId,
        defaultFilters
      );
      expect(result).toEqual(mockPaginationResponse);
    });

    it('should use default empty filters when none provided', async () => {
      mockQueryHandler.findUserPostedAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(mockUserId);

      expect(mockQueryHandler.findUserPostedAnnouncements).toHaveBeenCalledWith(mockUserId, {});
      expect(result).toEqual(mockPaginationResponse);
    });

    it('should handle filters with tags', async () => {
      const filtersWithTags: AnnouncementFiltersDto = {
        ...defaultFilters,
        tags: [AnnouncementTag.COMPETITIVE, AnnouncementTag.CASUAL],
      };
      mockQueryHandler.findUserPostedAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(mockUserId, filtersWithTags);

      expect(mockQueryHandler.findUserPostedAnnouncements).toHaveBeenCalledWith(
        mockUserId,
        filtersWithTags
      );
      expect(result).toEqual(mockPaginationResponse);
    });

    it('should handle filters with statuses', async () => {
      const filtersWithStatuses: AnnouncementFiltersDto = {
        ...defaultFilters,
        statuses: [AnnouncementStatus.OPEN, AnnouncementStatus.FULL],
      };
      mockQueryHandler.findUserPostedAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(mockUserId, filtersWithStatuses);

      expect(mockQueryHandler.findUserPostedAnnouncements).toHaveBeenCalledWith(
        mockUserId,
        filtersWithStatuses
      );
      expect(result).toEqual(mockPaginationResponse);
    });

    it('should handle filters with search term', async () => {
      const filtersWithSearch: AnnouncementFiltersDto = {
        ...defaultFilters,
        search: 'competitive match',
      };
      mockQueryHandler.findUserPostedAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(mockUserId, filtersWithSearch);

      expect(mockQueryHandler.findUserPostedAnnouncements).toHaveBeenCalledWith(
        mockUserId,
        filtersWithSearch
      );
      expect(result).toEqual(mockPaginationResponse);
    });

    it('should handle filters with sorting', async () => {
      const filtersWithSorting: AnnouncementFiltersDto = {
        ...defaultFilters,
        sortBy: 'sessionDate',
        sortDirection: 'desc',
      };
      mockQueryHandler.findUserPostedAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(mockUserId, filtersWithSorting);

      expect(mockQueryHandler.findUserPostedAnnouncements).toHaveBeenCalledWith(
        mockUserId,
        filtersWithSorting
      );
      expect(result).toEqual(mockPaginationResponse);
    });

    it('should handle custom pagination', async () => {
      const customPaginationFilters: AnnouncementFiltersDto = {
        limit: 10,
        offset: 30,
      };
      mockQueryHandler.findUserPostedAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(mockUserId, customPaginationFilters);

      expect(mockQueryHandler.findUserPostedAnnouncements).toHaveBeenCalledWith(
        mockUserId,
        customPaginationFilters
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
      mockQueryHandler.findUserPostedAnnouncements.mockResolvedValue(emptyResponse);

      const result = await useCase.execute(mockUserId, defaultFilters);

      expect(result).toEqual(emptyResponse);
      expect(result.data).toHaveLength(0);
    });

    it('should handle query handler errors', async () => {
      const queryError = new Error('Database query failed');
      mockQueryHandler.findUserPostedAnnouncements.mockRejectedValue(queryError);

      await expect(useCase.execute(mockUserId, defaultFilters)).rejects.toThrow(queryError);
    });

    it('should handle empty user id', async () => {
      mockQueryHandler.findUserPostedAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute('', defaultFilters);

      expect(mockQueryHandler.findUserPostedAnnouncements).toHaveBeenCalledWith('', defaultFilters);
      expect(result).toEqual(mockPaginationResponse);
    });

    it('should handle null user id', async () => {
      mockQueryHandler.findUserPostedAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(null as any, defaultFilters);

      expect(mockQueryHandler.findUserPostedAnnouncements).toHaveBeenCalledWith(
        null,
        defaultFilters
      );
    });

    it('should handle undefined user id', async () => {
      mockQueryHandler.findUserPostedAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(undefined as any, defaultFilters);

      expect(mockQueryHandler.findUserPostedAnnouncements).toHaveBeenCalledWith(
        undefined,
        defaultFilters
      );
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
      mockQueryHandler.findUserPostedAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(mockUserId, complexFilters);

      expect(mockQueryHandler.findUserPostedAnnouncements).toHaveBeenCalledWith(
        mockUserId,
        complexFilters
      );
      expect(result).toEqual(mockPaginationResponse);
    });

    it('should handle large pagination response', async () => {
      const largeResponse: PaginationResponseDto<AnnouncementLightDto> = {
        data: Array(25).fill(mockAnnouncementLight),
        total: 150,
        page: 2,
        limit: 25,
        offset: 25,
        totalPages: 6,
        hasMore: true,
      };
      mockQueryHandler.findUserPostedAnnouncements.mockResolvedValue(largeResponse);

      const result = await useCase.execute(mockUserId, { limit: 25, offset: 25 });

      expect(result).toEqual(largeResponse);
      expect(result.data).toHaveLength(25);
      expect(result.hasMore).toBe(true);
    });

    it('should handle undefined filters', async () => {
      mockQueryHandler.findUserPostedAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(mockUserId, undefined);

      expect(mockQueryHandler.findUserPostedAnnouncements).toHaveBeenCalledWith(mockUserId, {});
      expect(result).toEqual(mockPaginationResponse);
    });

    it('should handle undefined filters', async () => {
      mockQueryHandler.findUserPostedAnnouncements.mockResolvedValue(mockPaginationResponse);

      const result = await useCase.execute(mockUserId, undefined);

      expect(mockQueryHandler.findUserPostedAnnouncements).toHaveBeenCalledWith(mockUserId, {});
      expect(result).toEqual(mockPaginationResponse);
    });
  });
});
