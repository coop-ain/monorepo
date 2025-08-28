import { SubscribeNotificationDto } from '../../../../application/dto/subscribe-notification.dto';
import {
  NotificationSubscription,
  PrismaClient,
} from '../../../../../../shared/infrastructure/database/postgresql/prisma/generated/prisma/client';
import { Injectable } from '@nestjs/common';

@Injectable()
export class NotificationSubscriptionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async upsert(
    userId: string,
    subscriptionData: SubscribeNotificationDto
  ): Promise<NotificationSubscription> {
    return this.prisma.notificationSubscription.upsert({
      where: {
        userId_endpoint: {
          userId,
          endpoint: subscriptionData.endpoint,
        },
      },
      update: {
        p256dhKey: subscriptionData.keys.p256dh,
        authKey: subscriptionData.keys.auth,
        updatedAt: new Date(),
      },
      create: {
        userId,
        endpoint: subscriptionData.endpoint,
        p256dhKey: subscriptionData.keys.p256dh,
        authKey: subscriptionData.keys.auth,
      },
    });
  }

  async findByUserId(userId: string): Promise<NotificationSubscription[]> {
    return this.prisma.notificationSubscription.findMany({
      where: { userId },
    });
  }
  async findByUserIds(userIds: string[]): Promise<NotificationSubscription[]> {
    return this.prisma.notificationSubscription.findMany({
      where: {
        userId: {
          in: userIds,
        },
      },
    });
  }
}
