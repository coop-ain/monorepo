import { OmitType } from '@nestjs/swagger';
import { UserDto } from './user.dto';
import { PublicUser } from '@shared/src/lib/interfaces/user/public-user.interface';

export class PublicUserDto
  extends OmitType(UserDto, [
    'id',
    'discordId',
    'username',
    'globalName',
    'discriminator',
    'email',
  ] as const)
  implements PublicUser {}
