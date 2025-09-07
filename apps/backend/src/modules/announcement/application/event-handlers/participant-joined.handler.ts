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

    const announcement = await this.queryHandler.findAnnouncementWithDetails(event.announcementId);

    if (announcement) {
      const newParticipant = announcement.participants.find(p => p.id === event.participantId);
      const recipientIds = [
        announcement.owner.id,
        ...announcement.participants.map(p => p.id),
      ].filter(id => id !== event.participantId);

      const notification = {
        title: 'Nouveau coéquipier !',
        body: `${newParticipant?.displayName} a rejoint "${announcement.announcement.title}"`,
        targetUrl: `/fr/games/${announcement.game.igdbId}?announcement=${announcement.announcement.id}`,
      };

      this.logger.log(`Sending join push notification to ${recipientIds.length} users`);
      await this.webPushService.sendToUsers(recipientIds, notification);
    }
  }
}
