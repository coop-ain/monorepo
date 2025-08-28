import {
  ANNOUNCEMENT_REPOSITORY,
  IAnnouncementRepository,
} from '../../domain/ports/announcement.repository.interface';
import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { AnnouncementWithRelationsDto } from '../dto/announcement-with-relations.dto';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../ports/announcement-query.handler';
import { WebPushService } from '../../../notification/infrastructure/services/web-push.service';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../../../user/domain/ports/user.repository.interface';

@Injectable()
export class LeaveAnnouncementUseCase {
  private readonly logger = new Logger(LeaveAnnouncementUseCase.name);
  constructor(
    @Inject(ANNOUNCEMENT_REPOSITORY)
    private readonly announcementRepository: IAnnouncementRepository,
    @Inject(ANNOUNCEMENT_QUERY_HANDLER)
    private readonly announcementQueryHandler: IAnnouncementQueryHandler,
    private readonly webPushService: WebPushService,
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository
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

    const fullAnnouncement = await this.announcementQueryHandler.findAnnouncementWithDetails(
      announcementId,
      userId
    );

    //Envoyer les notifications PUSH
    const oldUser = await this.userRepository.findById(userId);
    const notificationInfos = existing.getLeaveNotificationDetails(oldUser.displayName);
    this.logger.log('Sending notifications to users: ' + notificationInfos.recipientIds.join(','));
    await this.webPushService.sendToUsers(
      notificationInfos.recipientIds,
      notificationInfos.notification
    );

    return fullAnnouncement;
  }
}
