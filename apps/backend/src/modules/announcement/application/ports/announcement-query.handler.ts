import { AnnouncementWithRelationsDto } from '../dto/announcement-with-relations.dto';
import { PaginationResponseDto } from '../../../../shared/application/dto/pagination-response.dto';
import { AnnouncementFiltersDto } from '../dto/announcement-filters.dto';
import { AnnouncementLightDto } from '../dto/announcement-light.dto';
import { DiscordChannelQueryModel } from '../models/discord-channel-query.model';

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
  ): Promise<PaginationResponseDto<AnnouncementLightDto>>;

  abstract findUserJoinedAnnouncements(
    userId: string,
    filters: AnnouncementFiltersDto
  ): Promise<PaginationResponseDto<AnnouncementLightDto>>;

  abstract findUserPostedAnnouncements(
    userId: string,
    filters: AnnouncementFiltersDto
  ): Promise<PaginationResponseDto<AnnouncementLightDto>>;

  abstract countJoinableAnnouncements(gameId: string): Promise<number>;

    abstract findAnnouncementForDiscordChannel(
    announcementId: string
  ): Promise<DiscordChannelQueryModel | null>;
}
