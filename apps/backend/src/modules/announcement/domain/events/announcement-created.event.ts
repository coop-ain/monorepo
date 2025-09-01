import { DomainEvent } from '../../../../shared/domain/events/domain-event.interface';

export class AnnouncementCreatedEvent implements DomainEvent {
  readonly occurredOn: Date = new Date();
  readonly eventName = 'AnnouncementCreated';

  constructor(
    public readonly announcementId: string,
    public readonly sessionDate: number
  ) {}
}
