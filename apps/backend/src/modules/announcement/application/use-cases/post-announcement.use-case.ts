import { Inject, Injectable } from '@nestjs/common';
import {
  ANNOUNCEMENT_REPOSITORY,
  IAnnouncementRepository,
} from '../../domain/ports/announcement.repository.interface';
import { Announcement } from '../../domain/entities/announcement.entity';
import { CreateAnnouncementDto } from '../dto/create-announcement.dto';
import { AnnouncementWithRelationsDto } from '../dto/announcement-with-relations.dto';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../ports/announcement-query.handler';
import { CommonException } from '../../../../shared/domain/exceptions/common.exceptions';
import { DomainEventPublisher } from '../../../../shared/application/services/domain-event-publisher.service';

@Injectable()
export class PostAnnouncementUseCase {
  constructor(
    @Inject(ANNOUNCEMENT_REPOSITORY)
    private readonly announcementRepository: IAnnouncementRepository,
    @Inject(ANNOUNCEMENT_QUERY_HANDLER)
    private readonly announcementQueryHandler: IAnnouncementQueryHandler,
    private readonly domainEventPublisher: DomainEventPublisher
  ) {}

  async execute(
    createData: CreateAnnouncementDto,
    userId: string
  ): Promise<AnnouncementWithRelationsDto> {
    if (!userId?.trim()) {
      throw CommonException.invalidUserId();
    }

    const domainCreateData = createData.toDomain();

    const hasUserActiveAnnouncementForThisGame =
      await this.announcementRepository.hasActiveAnnouncementForGame(
        userId,
        domainCreateData.gameId
      );

    const validatedData = Announcement.create(
      domainCreateData,
      hasUserActiveAnnouncementForThisGame
    );

    const createdAnnouncement = await this.announcementRepository.create(validatedData, userId);

    createdAnnouncement.emitCreatedEvent();

    const result = await this.announcementQueryHandler.findAnnouncementWithDetails(
      createdAnnouncement.id,
      userId
    );

    if (!result) {
      throw CommonException.operationFailed(
        'create announcement',
        'failed to retrieve created announcement'
      );
    }

    await this.domainEventPublisher.publishEventsFromAggregate(createdAnnouncement);

    return result;
  }
}
