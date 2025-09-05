import { WebPushService } from '../../../notification/infrastructure/services/web-push.service';
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { ParticipantJoinedEvent } from '../../domain/events/participant-joined.event';
import { Inject, Logger } from '@nestjs/common';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../ports/announcement-query.handler';

@EventsHandler(ParticipantJoinedEvent)
export class ParticipantJoinedHandler implements IEventHandler<ParticipantJoinedEvent> {
  private readonly logger = new Logger(ParticipantJoinedHandler.name);

  constructor(
    private readonly webPushService: WebPushService,
    @Inject(ANNOUNCEMENT_QUERY_HANDLER)
    private readonly queryHandler: IAnnouncementQueryHandler
  ) {}

  async handle(event: ParticipantJoinedEvent): Promise<void> {
    this.logger.log(
      `Participant ${event.participantId} joined announcement ${event.announcementId}`
    );

    const fullAnnouncement = await this.queryHandler.findAnnouncementWithDetails(
      event.announcementId
    );

    if (fullAnnouncement) {
      const newParticipant = fullAnnouncement.participants.find(p => p.id === event.participantId);
      const recipientIds = [
        fullAnnouncement.owner.id,
        ...fullAnnouncement.participants.map(p => p.id),
      ].filter(id => id !== event.participantId);

      const notification = {
        title: 'Nouveau coéquipier !',
        body: `${newParticipant?.displayName} a rejoint "${fullAnnouncement.announcement.title}"`,
        targetUrl: `/fr/games/${fullAnnouncement.game.igdbId}?announcement=${fullAnnouncement.announcement.id}`,
      };

      this.logger.log(`Sending join notification to ${recipientIds.length} users`);
      await this.webPushService.sendToUsers(recipientIds, notification);
    }
  }
}
