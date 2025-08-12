import {
  ANNOUNCEMENT_REPOSITORY,
  IAnnouncementRepository,
} from '../../domain/ports/announcement.repository.interface';
import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { AnnouncementStatus } from '@shared/src/lib/enums/AnnouncementStatus.enum';
import { AnnouncementWithRelationsDto } from '../dto/announcement-with-relations.dto';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../ports/announcement-query.handler';

@Injectable()
export class CancelAnnouncementUseCase {
  constructor(
    @Inject(ANNOUNCEMENT_REPOSITORY)
    private readonly announcementRepository: IAnnouncementRepository,
    @Inject(ANNOUNCEMENT_QUERY_HANDLER)
    private readonly announcementQueryHandler: IAnnouncementQueryHandler
  ) {}

  async execute(announcementId: string, userId: string): Promise<AnnouncementWithRelationsDto> {
    const existing = await this.announcementRepository.findById(announcementId);
    if (!existing) {
      throw new NotFoundException('Announcement not found');
    }

    if (!existing.validateCanBeCancelled(userId)) {
      throw new ForbiddenException('This announcement cannot be cancelled');
    }

    await this.announcementRepository.update(announcementId, {
      status: AnnouncementStatus.CANCELLED,
    });

    return this.announcementQueryHandler.findAnnouncementWithDetails(announcementId, userId);
  }
}
