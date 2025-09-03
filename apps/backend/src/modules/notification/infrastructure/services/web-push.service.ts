import { ConfigService } from '@nestjs/config';
import * as webpush from 'web-push';
import { NotificationSubscriptionRepository } from '../persistance/database/postgres/notification-subscription.repository';
import { Injectable, Logger } from '@nestjs/common';
import { NotificationSubscription } from '../../../../shared/infrastructure/database/postgresql/prisma/generated/prisma/client';
import { NgswNotificationAdapter } from '../adapters/ngsw-notification.adapter';
import { AppNotification } from '@shared/src';

@Injectable()
export class WebPushService {
  private readonly logger = new Logger(WebPushService.name);
  constructor(
    private readonly notificationRepository: NotificationSubscriptionRepository,
    private readonly configService: ConfigService
  ) {
    webpush.setVapidDetails(
      `mailto:${this.configService.get<string>('EMAIL')}`,
      this.configService.get<string>('VAPID_PUBLIC_KEY'),
      this.configService.get<string>('VAPID_PRIVATE_KEY')
    );
  }

  async sendToUsers(userIds: string[], payload: AppNotification): Promise<void> {
    const allSubscriptions = await this.getAllSubscriptionsForUsers(userIds);

    if (allSubscriptions.length === 0) {
      console.log('No subscriptions found for users:', userIds);
      return;
    }

    const promises = allSubscriptions.map(subscription =>
      this.sendToSubscription(subscription, payload).catch(console.error)
    );

    await Promise.allSettled(promises);
  }

  private async getAllSubscriptionsForUsers(
    userIds: string[]
  ): Promise<NotificationSubscription[]> {
    return this.notificationRepository.findByUserIds(userIds);
  }

  private async sendToSubscription(
    subscription: NotificationSubscription,
    payload: AppNotification
  ): Promise<void> {
    const pushSubscription = {
      endpoint: subscription.endpoint,
      keys: { p256dh: subscription.p256dhKey, auth: subscription.authKey },
    };

    const ngswPayload = NgswNotificationAdapter.toPayload(payload);

    try {
      await webpush.sendNotification(pushSubscription, JSON.stringify(ngswPayload));
    } catch (error) {
      this.logger.error('Failed to send push notification:', error.message);
    }
  }
}
