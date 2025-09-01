import { Announcement } from '../entities/announcement.entity';
import { DomainEvent } from '../../../../shared/domain/events/domain-event.interface';

export class ParticipantLeftEvent implements DomainEvent {
  readonly occurredOn: Date = new Date();
  readonly eventName = 'ParticipantLeft';

  constructor(
    public readonly announcementId: string,
    public readonly participantId: string,
    public readonly announcement: Announcement
  ) {}
}
