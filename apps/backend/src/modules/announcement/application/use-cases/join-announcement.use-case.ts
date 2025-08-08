import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  ANNOUNCEMENT_REPOSITORY,
  IAnnouncementRepository,
} from '../../domain/ports/announcement.repository.interface';
import { AnnouncementStatus } from '@shared/src/lib/enums/AnnouncementStatus.enum';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../ports/announcement-query.handler';
import { AnnouncementWithRelationsDto } from '../dto/announcement-with-relations.dto';

@Injectable()
export class JoinAnnouncementUseCase {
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

    existing.canAddParticipant(userId);

    await this.announcementRepository.addParticipant(userId, announcementId);

    existing.participantIds.push(userId);
    if (existing.isFull()) {
      await this.announcementRepository.update(announcementId, {
        status: AnnouncementStatus.FULL,
      });
    }
    return await this.announcementQueryHandler.findAnnouncementWithDetails(announcementId, userId);
  }
}
