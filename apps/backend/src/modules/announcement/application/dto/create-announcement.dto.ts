import { AnnouncementTag } from '@shared/src/lib/enums/AnnouncementTag.enum';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { ICreateAnnouncementData } from '@shared/src/lib/domain/modules/announcement/create-announcement-data.interface';
import { DtoFor } from '../../../../shared/application/dto/dto.types';
import { AnnouncementStatus } from '@shared/src/lib/enums/AnnouncementStatus.enum';

export class CreateAnnouncementDto implements DtoFor<ICreateAnnouncementData, 'status'> {
  @ApiProperty({ minLength: 5, maxLength: 100 })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ minLength: 10, maxLength: 1000 })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({ minimum: 1, maximum: 20 })
  @IsInt()
  @Min(1)
  @Max(20)
  nbWantedPlayers: number;

  @ApiProperty()
  @IsInt()
  @Min(Math.floor(Date.now() / 1000))
  sessionDate: number;

  @ApiProperty({ type: [String], enum: AnnouncementTag })
  @IsArray()
  @ArrayNotEmpty()
  @IsEnum(AnnouncementTag, { each: true })
  tags: AnnouncementTag[];

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  gameId: string;

  @ApiPropertyOptional({ minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  estimatedDuration?: number;

  toDomain(): ICreateAnnouncementData {
    return {
      ...this,
      tags: this.tags as string[],
      status: AnnouncementStatus.OPEN as string,
    };
  }
}
