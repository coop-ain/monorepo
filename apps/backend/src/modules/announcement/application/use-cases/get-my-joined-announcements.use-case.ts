import { Inject, Injectable } from '@nestjs/common';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../ports/announcement-query.handler';
import { PaginationResponseDto } from '../../../../shared/application/dto/pagination-response.dto';
import { AnnouncementWithRelationsDto } from '../dto/announcement-with-relations.dto';
import { AnnouncementFiltersDto } from '../dto/announcement-filters.dto';

@Injectable()
export class GetMyJoinedAnnouncementsUseCase {
  constructor(
    @Inject(ANNOUNCEMENT_QUERY_HANDLER)
    private readonly announcementQueryHandler: IAnnouncementQueryHandler
  ) {}

  async execute(
    userId: string,
    filters: AnnouncementFiltersDto = {}
  ): Promise<PaginationResponseDto<AnnouncementWithRelationsDto>> {
    return this.announcementQueryHandler.findUserJoinedAnnouncements(userId, filters);
  }
}
