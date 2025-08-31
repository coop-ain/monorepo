import { AnnouncementStatus } from '@shared/src';
import { Announcement } from '../entities/announcement.entity';
import { DomainEvent } from '../../../../shared/domain/events/domain-event.interface';

export class AnnouncementStatusChangedEvent implements DomainEvent {
  readonly occurredOn: Date = new Date();
  readonly eventName = 'AnnouncementStatusChanged';

  constructor(
    public readonly announcementId: string,
    public readonly oldStatus: AnnouncementStatus,
    public readonly newStatus: AnnouncementStatus,
    public readonly announcement: Announcement
  ) {}
}
