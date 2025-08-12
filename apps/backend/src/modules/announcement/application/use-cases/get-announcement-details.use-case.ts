import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../ports/announcement-query.handler';
import { AnnouncementWithRelationsDto } from '../dto/announcement-with-relations.dto';
import {
  ANNOUNCEMENT_REPOSITORY,
  IAnnouncementRepository,
} from '../../domain/ports/announcement.repository.interface';

@Injectable()
export class GetAnnouncementDetailsUseCase {
  constructor(
    @Inject(ANNOUNCEMENT_REPOSITORY)
    private readonly announcementRepository: IAnnouncementRepository,
    @Inject(ANNOUNCEMENT_QUERY_HANDLER)
    private readonly announcementQueryHandler: IAnnouncementQueryHandler
  ) {}

  async execute(id: string, currentUserId?: string): Promise<AnnouncementWithRelationsDto> {
    const existing = await this.announcementRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Announcement not found');
    }

    return this.announcementQueryHandler.findAnnouncementWithDetails(id, currentUserId);
  }
}
