import { Module } from '@nestjs/common';
import { NotificationController } from './infrastructure/http/controllers/notification.controller';
import { PostgresqlModule } from '../../shared/infrastructure/database/postgresql/postgresql.module';
import { NotificationSubscriptionRepository } from './infrastructure/persistance/database/postgres/notification-subscription.repository';

@Module({
  imports: [PostgresqlModule],
  controllers: [NotificationController],
  providers: [NotificationSubscriptionRepository],
  exports: [],
})
export class NotificationModule {}
