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
import { DomainEventPublisher } from '../../../../shared/application/services/domain-event-publisher.service';

@Injectable()
export class UpdateAnnouncementUseCase {
  constructor(
    @Inject(ANNOUNCEMENT_REPOSITORY)
    private readonly announcementRepository: IAnnouncementRepository,
    @Inject(ANNOUNCEMENT_QUERY_HANDLER)
    private readonly announcementQueryHandler: IAnnouncementQueryHandler,
    private readonly domainEventPublisher: DomainEventPublisher
  ) {}

  async execute(
    announcementId: string,
    updateData: UpdateAnnouncementDto,
    userId: string
  ): Promise<AnnouncementWithRelationsDto> {
    const existing = await this.announcementRepository.findById(announcementId);
    if (!existing) throw new NotFoundException('Announcement not found');

    const oldSessionDate = existing.sessionDate;
    existing.validateUpdate(updateData, userId);
    const updatedAnnouncement = await this.announcementRepository.update(
      announcementId,
      updateData
    );
    if (updatedAnnouncement && updateData.sessionDate) {
      updatedAnnouncement.emitSessionDateUpdatedEvent(oldSessionDate, updateData.sessionDate);
      await this.domainEventPublisher.publishEventsFromAggregate(updatedAnnouncement);
    }
    return await this.announcementQueryHandler.findAnnouncementWithDetails(
      updatedAnnouncement.id,
      userId
    );
  }
}
