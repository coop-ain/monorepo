import { ApiProperty } from '@nestjs/swagger';
import { AnnouncementDto } from './announcement.dto';
import { PublicUserDto } from '../../../user/application/dto/public-user.dto';
import { GameExtraLightDto } from '../../../game/application/dtos/game-extra-light.dto';
import { DtoFor } from '../../../../shared/application/dto/dto.types';
import { IAnnouncementWithRelations } from '@shared/src/lib/interfaces/announcement/announcement-with-relations.interface';

export class AnnouncementWithRelationsDto implements DtoFor<IAnnouncementWithRelations> {
  @ApiProperty()
  announcement: AnnouncementDto;

  @ApiProperty()
  owner: PublicUserDto;

  @ApiProperty()
  game: GameExtraLightDto;

  @ApiProperty({ type: [PublicUserDto] })
  participants: PublicUserDto[];
}
