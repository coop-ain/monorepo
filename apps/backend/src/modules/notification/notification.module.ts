import { Module } from '@nestjs/common';
import { NotificationController } from './infrastructure/http/controllers/notification.controller';
import { PostgresqlModule } from '../../shared/infrastructure/database/postgresql/postgresql.module';
import { NotificationSubscriptionRepository } from './infrastructure/persistance/database/postgres/notification-subscription.repository';
import { WebPushService } from './infrastructure/services/web-push.service';

@Module({
  imports: [PostgresqlModule],
  controllers: [NotificationController],
  providers: [NotificationSubscriptionRepository, WebPushService],
  exports: [WebPushService],
})
export class NotificationModule {}
