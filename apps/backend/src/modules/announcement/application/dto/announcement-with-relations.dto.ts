import { ApiProperty } from '@nestjs/swagger';
import { AnnouncementDto } from './announcement.dto';
import { PublicUserDto } from '../../../user/application/dto/public-user.dto';
import { GameExtraLightDto } from '../../../game/application/dtos/game-extra-light.dto';

export class AnnouncementWithRelationsDto {
  @ApiProperty()
  announcement: AnnouncementDto;

  @ApiProperty()
  owner: PublicUserDto;

  @ApiProperty()
  game: GameExtraLightDto;

  @ApiProperty({ type: [PublicUserDto] })
  participants: PublicUserDto[];
}
