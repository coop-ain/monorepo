import { AnnouncementWithRelationsDto } from '../dto/announcement-with-relations.dto';
import { PaginationResponseDto } from '../../../../shared/application/dto/pagination-response.dto';
import { AnnouncementFiltersDto } from '../dto/announcement-filters.dto';

export const ANNOUNCEMENT_QUERY_HANDLER = Symbol('ANNOUNCEMENT_QUERY_HANDLER');

export abstract class IAnnouncementQueryHandler {
  abstract findAnnouncementWithDetails(
    id: string,
    currentUserId?: string
  ): Promise<AnnouncementWithRelationsDto | null>;

  abstract findGameAnnouncements(
    gameId: string,
    filters: AnnouncementFiltersDto,
    currentUserId?: string
  ): Promise<PaginationResponseDto<AnnouncementWithRelationsDto>>;

  abstract findUserJoinedAnnouncements(
    userId: string,
    filters: AnnouncementFiltersDto
  ): Promise<PaginationResponseDto<AnnouncementWithRelationsDto>>;

  abstract findUserPostedAnnouncements(
    userId: string,
    filters: AnnouncementFiltersDto
  ): Promise<PaginationResponseDto<AnnouncementWithRelationsDto>>;
}
