import { Inject, Injectable } from '@nestjs/common';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../ports/announcement-query.handler';
import { PaginationResponseDto } from '../../../../shared/application/dto/pagination-response.dto';
import { AnnouncementFiltersDto } from '../dto/announcement-filters.dto';
import { AnnouncementLightDto } from '../dto/announcement-light.dto';

@Injectable()
export class GetMyPostedAnnouncementsUseCase {
  constructor(
    @Inject(ANNOUNCEMENT_QUERY_HANDLER)
    private readonly announcementQueryHandler: IAnnouncementQueryHandler
  ) {}

  async execute(
    userId: string,
    filters: AnnouncementFiltersDto = {}
  ): Promise<PaginationResponseDto<AnnouncementLightDto>> {
    return this.announcementQueryHandler.findUserPostedAnnouncements(userId, filters);
  }
}
