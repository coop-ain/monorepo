import { Injectable } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import { AggregateRoot } from '../../domain/aggregate-root.base';

@Injectable()
export class DomainEventPublisher {
  constructor(private readonly eventBus: EventBus) {}

  async publishEventsFromAggregate(aggregate: AggregateRoot): Promise<void> {
    const domainEvents = aggregate.getDomainEvents();

    if (domainEvents.length === 0) return;

    for (const event of domainEvents) await this.eventBus.publish(event);

    aggregate.clearDomainEvents();
  }
}
