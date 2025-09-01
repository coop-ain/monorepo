import { Announcement } from '../entities/announcement.entity';
import { DomainEvent } from '../../../../shared/domain/events/domain-event.interface';

export class ParticipantJoinedEvent implements DomainEvent {
  readonly occurredOn: Date = new Date();
  readonly eventName = 'ParticipantJoined';

  constructor(
    public readonly announcementId: string,
    public readonly participantId: string,
    public readonly announcement: Announcement
  ) {}
}
