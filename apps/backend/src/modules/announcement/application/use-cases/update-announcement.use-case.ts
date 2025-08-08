import {
  ANNOUNCEMENT_REPOSITORY,
  IAnnouncementRepository,
} from '../../domain/ports/announcement.repository.interface';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { UpdateAnnouncementDto } from '../dto/update-announcement.dto';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../ports/announcement-query.handler';
import { AnnouncementWithRelationsDto } from '../dto/announcement-with-relations.dto';

@Injectable()
export class UpdateAnnouncementUseCase {
  constructor(
    @Inject(ANNOUNCEMENT_REPOSITORY)
    private readonly announcementRepository: IAnnouncementRepository,
    @Inject(ANNOUNCEMENT_QUERY_HANDLER)
    private readonly announcementQueryHandler: IAnnouncementQueryHandler
  ) {}

  async execute(
    announcementId: string,
    updateData: UpdateAnnouncementDto,
    userId: string
  ): Promise<AnnouncementWithRelationsDto> {
    const existing = await this.announcementRepository.findById(announcementId);
    if (!existing) throw new NotFoundException('Announcement not found');

    existing.validateUpdate(updateData, userId);
    const updatedAnnouncement = await this.announcementRepository.update(
      announcementId,
      updateData
    );
    return await this.announcementQueryHandler.findAnnouncementWithDetails(
      updatedAnnouncement.id,
      userId
    );
  }
}
