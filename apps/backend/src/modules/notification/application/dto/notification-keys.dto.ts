import { IsNotEmpty, IsString } from 'class-validator';

export class NotificationKeysDto {
  @IsString()
  @IsNotEmpty()
  p256dh: string;

  @IsString()
  @IsNotEmpty()
  auth: string;
}
