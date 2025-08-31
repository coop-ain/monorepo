import { DomainEvent } from '../../../../shared/domain/events/domain-event.interface';

export class SessionDateUpdatedEvent implements DomainEvent {
  readonly occurredOn: Date = new Date();
  readonly eventName = 'SessionDateUpdated';

  constructor(
    public readonly announcementId: string,
    public readonly oldSessionDate: number,
    public readonly newSessionDate: number
  ) {}
}
