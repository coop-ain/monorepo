import { User } from '../../domain/entities/user.entity';
import { ApiProperty } from '@nestjs/swagger';
import { IUser } from '@shared/src/lib/interfaces/user/user.interface';

export class UserDto implements IUser {
  @ApiProperty()
  id: string;

  @ApiProperty()
  discordId: string;

  @ApiProperty()
  username: string;

  @ApiProperty({ nullable: true })
  globalName: string | null;

  @ApiProperty({ nullable: true })
  discriminator: string | null;

  @ApiProperty({ nullable: true })
  avatarUrl: string | null;

  @ApiProperty()
  displayName: string;

  @ApiProperty({ nullable: true })
  email: string | null;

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
}
