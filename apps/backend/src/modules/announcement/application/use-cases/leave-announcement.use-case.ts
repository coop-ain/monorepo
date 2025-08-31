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
import { DomainEventPublisher } from '../../../../shared/application/services/domain-event-publisher.service';

@Injectable()
export class LeaveAnnouncementUseCase {
  constructor(
    @Inject(ANNOUNCEMENT_REPOSITORY)
    private readonly announcementRepository: IAnnouncementRepository,
    @Inject(ANNOUNCEMENT_QUERY_HANDLER)
    private readonly announcementQueryHandler: IAnnouncementQueryHandler,
    private readonly domainEventPublisher: DomainEventPublisher
  ) {}

  async execute(announcementId: string, userId: string): Promise<AnnouncementWithRelationsDto> {
    const existing = await this.announcementRepository.findById(announcementId);
    if (!existing) {
      throw new NotFoundException('Announcement not found');
    }

    existing.removeParticipant(userId);

    await this.announcementRepository.removeParticipant(userId, announcementId);

    const statusChanged = existing.ensureCorrectStatus();
    if (statusChanged) {
      await this.announcementRepository.update(announcementId, {
        status: existing.status,
      });
    }

    await this.domainEventPublisher.publishEventsFromAggregate(existing);

    return await this.announcementQueryHandler.findAnnouncementWithDetails(announcementId, userId);
  }
}
