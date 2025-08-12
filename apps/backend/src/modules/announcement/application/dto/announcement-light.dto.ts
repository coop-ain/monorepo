import { ApiProperty } from '@nestjs/swagger';
import { PublicUserDto } from '../../../user/application/dto/public-user.dto';
import { AnnouncementStatus } from '@shared/src/lib/enums/AnnouncementStatus.enum';
import { AnnouncementTag } from '@shared/src/lib/enums/AnnouncementTag.enum';
import { DtoFor } from '../../../../shared/application/dto/dto.types';
import { IAnnouncementLight } from '@shared/src/lib/interfaces/announcement/announcement-light.interface';

export class AnnouncementLightDto implements DtoFor<IAnnouncementLight> {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  owner: PublicUserDto;

  @ApiProperty()
  @ApiProperty()
  nbWantedPlayers: number;

  @ApiProperty()
  sessionDate: number;

  @ApiProperty({ enum: AnnouncementStatus })
  status: AnnouncementStatus;

  @ApiProperty({ type: [String], enum: AnnouncementTag })
  tags: AnnouncementTag[];

  @ApiProperty()
  nbParticipants: number;

  @ApiProperty()
  gameName: string;
}
