import { AnnouncementTag } from '@shared/src/lib/enums/AnnouncementTag.enum';
import { ApiProperty } from '@nestjs/swagger';
import { AnnouncementStatus } from '@shared/src/lib/enums/AnnouncementStatus.enum';
import { Announcement } from '../../domain/entities/announcement.entity';
import { DtoFor } from '../../../../shared/application/dto/dto.types';
import { IAnnouncement } from '@shared/src/lib/interfaces/announcement/announcement.interface';

export class AnnouncementDto implements DtoFor<IAnnouncement> {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  description: string;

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
  createdAt: number;

  @ApiProperty()
  nbParticipants: number;

  @ApiProperty({ nullable: true })
  estimatedDuration?: number;

  @ApiProperty()
  canJoin: boolean;

  @ApiProperty()
  canLeave: boolean;

  @ApiProperty()
  canEdit: boolean;

  @ApiProperty()
  canCancel: boolean;

  @ApiProperty()
  isStartingSoon: boolean;

  static fromEntity(announcement: Announcement, callerId?: string): AnnouncementDto {
    return {
      id: announcement.id,
      title: announcement.title,
      description: announcement.description,
      nbWantedPlayers: announcement.nbWantedPlayers,
      sessionDate: announcement.sessionDate,
      status: announcement.status,
      tags: announcement.tags,
      createdAt: announcement.createdAt,
      nbParticipants: announcement.participantIds.length,
      estimatedDuration: announcement.estimatedDuration,
      canJoin: callerId ? announcement.canJoin(callerId) : false,
      canLeave: callerId ? announcement.canLeave(callerId) : false,
      canEdit: callerId ? announcement.canEdit(callerId) : false,
      canCancel: callerId ? announcement.canCancel(callerId) : false,
      isStartingSoon: announcement.isStartingSoon(),
    };
  }
}
