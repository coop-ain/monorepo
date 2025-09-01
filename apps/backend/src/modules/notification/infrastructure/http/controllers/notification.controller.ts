import { Body, Controller, Post } from '@nestjs/common';
import {
  ConnectedUser,
  GetConnectedUser,
} from '../../../../../shared/infrastructure/http/decorators/get-connected-user.decorator';
import { SubscribeNotificationDto } from '../../../application/dto/subscribe-notification.dto';
import { NotificationSubscriptionRepository } from '../../persistance/database/postgres/notification-subscription.repository';

@Controller('notifications')
export class NotificationController {
  constructor(
    private readonly notificationSubscriptionRepository: NotificationSubscriptionRepository
  ) {}
  @Post('subscribe')
  async subscribe(
    @Body() subscribeDto: SubscribeNotificationDto,
    @GetConnectedUser() user: ConnectedUser
  ) {
    return await this.notificationSubscriptionRepository.upsert(user.id, subscribeDto);
  }
}
