import {
  ANNOUNCEMENT_REPOSITORY,
  IAnnouncementRepository,
} from '../../domain/ports/announcement.repository.interface';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { AnnouncementWithRelationsDto } from '../dto/announcement-with-relations.dto';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../ports/announcement-query.handler';

@Injectable()
export class LeaveAnnouncementUseCase {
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

    existing.validateCanLeave(userId);

    await this.announcementRepository.removeParticipant(userId, announcementId);

    existing.participantIds = existing.participantIds.filter(id => id !== userId);

    const statusChanged = existing.ensureCorrectStatus();
    if (statusChanged) {
      await this.announcementRepository.update(announcementId, {
        status: existing.status,
      });
    }
    return await this.announcementQueryHandler.findAnnouncementWithDetails(announcementId, userId);
  }
}
