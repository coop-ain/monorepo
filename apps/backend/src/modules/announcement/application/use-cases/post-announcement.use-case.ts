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

@Injectable()
export class PostAnnouncementUseCase {
  constructor(
    @Inject(ANNOUNCEMENT_REPOSITORY)
    private readonly announcementRepository: IAnnouncementRepository,
    @Inject(ANNOUNCEMENT_QUERY_HANDLER)
    private readonly announcementQueryHandler: IAnnouncementQueryHandler
  ) {}

  async execute(
    createData: CreateAnnouncementDto,
    userId: string
  ): Promise<AnnouncementWithRelationsDto> {
    const domainCreateData = createData.toDomain();
    const validatedData = Announcement.create(domainCreateData);

    const createdAnnouncement = await this.announcementRepository.create(validatedData, userId);

    return await this.announcementQueryHandler.findAnnouncementWithDetails(
      createdAnnouncement.id,
      userId
    );
  }
}
