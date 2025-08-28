import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import {
  ANNOUNCEMENT_REPOSITORY,
  IAnnouncementRepository,
} from '../../domain/ports/announcement.repository.interface';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../ports/announcement-query.handler';
import { AnnouncementWithRelationsDto } from '../dto/announcement-with-relations.dto';
import { WebPushService } from '../../../notification/infrastructure/services/web-push.service';

@Injectable()
export class JoinAnnouncementUseCase {
  private readonly logger = new Logger(JoinAnnouncementUseCase.name);
  constructor(
    @Inject(ANNOUNCEMENT_REPOSITORY)
    private readonly announcementRepository: IAnnouncementRepository,
    @Inject(ANNOUNCEMENT_QUERY_HANDLER)
    private readonly announcementQueryHandler: IAnnouncementQueryHandler,
    private readonly webPushService: WebPushService
  ) {}

  async execute(announcementId: string, userId: string): Promise<AnnouncementWithRelationsDto> {
    const existing = await this.announcementRepository.findById(announcementId);
    if (!existing) {
      throw new NotFoundException('Announcement not found');
    }

    existing.canAddParticipant(userId);

    await this.announcementRepository.addParticipant(userId, announcementId);

    existing.participantIds.push(userId);
    const statusChanged = existing.ensureCorrectStatus();
    if (statusChanged) {
      await this.announcementRepository.update(announcementId, {
        status: existing.status,
      });
    }

    const fullAnnouncement = await this.announcementQueryHandler.findAnnouncementWithDetails(
      announcementId,
      userId
    );
    //Envoyer les notifications PUSH
    this.logger.log('Sending push notifications');
    const newParticipant = fullAnnouncement.participants.find(p => p.id === userId);
    const notificationInfos = existing.getJoinNotificationDetails(
      userId,
      newParticipant.displayName
    );
    this.logger.log('Sending notifications to users: ' + notificationInfos.recipientIds.join(','));
    await this.webPushService.sendToUsers(
      notificationInfos.recipientIds,
      notificationInfos.notification
    );
    return fullAnnouncement;
  }
}
