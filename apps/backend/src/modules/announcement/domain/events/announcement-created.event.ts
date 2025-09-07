import { DomainEvent } from '../../../../shared/domain/events/domain-event.interface';
import { Announcement } from '../entities/announcement.entity';

export class AnnouncementCreatedEvent implements DomainEvent {
  readonly occurredOn: Date = new Date();
  readonly eventName = 'AnnouncementCreated';

  constructor(public readonly announcement: Announcement) {}
}
