import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { ParticipantLeftEvent } from '../../domain/events/participant-left.event';
import { Inject, Logger } from '@nestjs/common';
import { WebPushService } from '../../../notification/infrastructure/services/web-push.service';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../ports/announcement-query.handler';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../../../user/domain/ports/user.repository.interface';

@EventsHandler(ParticipantLeftEvent)
export class ParticipantLeftHandler implements IEventHandler<ParticipantLeftEvent> {
  private readonly logger = new Logger(ParticipantLeftHandler.name);

  constructor(
    private readonly webPushService: WebPushService,
    @Inject(ANNOUNCEMENT_QUERY_HANDLER)
    private readonly queryHandler: IAnnouncementQueryHandler,
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository
  ) {}

  async handle(event: ParticipantLeftEvent): Promise<void> {
    this.logger.log(`Participant ${event.participantId} left announcement ${event.announcementId}`);

    const [fullAnnouncement, leftUser] = await Promise.all([
      this.queryHandler.findAnnouncementWithDetails(event.announcementId),
      this.userRepository.findById(event.participantId),
    ]);

    if (fullAnnouncement && leftUser) {
      const recipientIds = [
        fullAnnouncement.owner.id,
        ...fullAnnouncement.participants.map(p => p.id),
      ];

      const notification = {
        title: "Un coéquipier s'en est allé",
        body: `${leftUser.displayName} a quitté "${fullAnnouncement.announcement.title}"`,
        targetUrl: `/fr/games/${fullAnnouncement.game.igdbId}?announcement=${fullAnnouncement.announcement.id}`,
      };

      this.logger.log(`Sending leave notification to ${recipientIds.length} users`);
      await this.webPushService.sendToUsers(recipientIds, notification);
    }
  }
}
