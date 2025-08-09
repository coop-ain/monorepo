import { ApiProperty } from '@nestjs/swagger';
import { UserDto } from './user.dto';
import { User } from '../../domain/entities/user.entity';
import { UserDisplayHelper } from '../../domain/helpers/user-display.helper';
import { PrismaPublicUserPayload } from '../../../announcement/infrastructure/persistance/database/postgres/announcement-query.repository';
import { DtoFor } from '../../../../shared/application/dto/dto.types';
import { IPublicUser } from '@shared/src/lib/interfaces/user/public-user.interface';

export class PublicUserDto implements DtoFor<IPublicUser> {
  @ApiProperty()
  id: string;

  @ApiProperty({ nullable: true })
  avatarUrl: string | null;

  @ApiProperty()
  displayName: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  isStreamer: boolean;

  static fromEntity(user: User): UserDto {
    return {
      id: user.id,
      discordId: user.discordId,
      username: user.username,
      globalName: user.globalName,
      discriminator: user.discriminator,
      avatarUrl: user.avatarUrl,
      displayName: user.displayName,
      email: user.email,
      description: user.description,
      isStreamer: user.isStreamer,
    };
  }

  static fromPrisma(user: PrismaPublicUserPayload): PublicUserDto {
    return {
      id: user.id,
      avatarUrl: UserDisplayHelper.avatarUrl(user.discordId, user.avatar),
      displayName: UserDisplayHelper.displayName(user.globalName, user.username),
      description: user.description ?? '',
      isStreamer: user.isStreamer,
    };
  }
}
