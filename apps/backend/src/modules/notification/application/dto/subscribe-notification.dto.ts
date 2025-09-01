import { IsNotEmpty, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { NotificationKeysDto } from './notification-keys.dto';

export class SubscribeNotificationDto {
  @IsString()
  @IsNotEmpty()
  endpoint: string;

  @ValidateNested()
  @Type(() => NotificationKeysDto)
  keys: NotificationKeysDto;
}
