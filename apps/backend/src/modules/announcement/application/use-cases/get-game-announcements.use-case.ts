import { Inject, Injectable } from '@nestjs/common';
import { PaginationResponseDto } from '../../../../shared/application/dto/pagination-response.dto';
import { AnnouncementFiltersDto } from '../dto/announcement-filters.dto';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../ports/announcement-query.handler';
import { AnnouncementLightDto } from '../dto/announcement-light.dto';

@Injectable()
export class GetGameAnnouncementsUseCase {
  constructor(
    @Inject(ANNOUNCEMENT_QUERY_HANDLER)
    private readonly announcementQueryHandler: IAnnouncementQueryHandler
  ) {}

  async execute(
    gameId: string,
    filters: AnnouncementFiltersDto,
    currentUserId?: string
  ): Promise<PaginationResponseDto<AnnouncementLightDto>> {
    return this.announcementQueryHandler.findGameAnnouncements(gameId, filters, currentUserId);
  }
}
