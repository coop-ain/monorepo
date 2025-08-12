import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { IUpdateAnnouncementData } from '@shared/src/lib/domain/modules/announcement/update-announcement-data.interface';
import { AnnouncementTag } from '@shared/src/lib/enums/AnnouncementTag.enum';
import { AnnouncementStatus } from '@shared/src/lib/enums/AnnouncementStatus.enum';
import { DtoFor } from '../../../../shared/application/dto/dto.types';

export class UpdateAnnouncementDto implements DtoFor<IUpdateAnnouncementData> {
  @ApiPropertyOptional({ minLength: 5, maxLength: 100 })
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(100)
  title?: string;

  @ApiPropertyOptional({ minLength: 10, maxLength: 1000 })
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(1000)
  description?: string;

  @ApiPropertyOptional({ minimum: 1, maximum: 20 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  nbWantedPlayers?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(Math.floor(Date.now() / 1000))
  sessionDate?: number;

  @ApiPropertyOptional({ type: [String], enum: AnnouncementTag })
  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @IsEnum(AnnouncementTag, { each: true })
  tags?: AnnouncementTag[];

  @ApiPropertyOptional({ minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  estimatedDuration?: number;

  @ApiPropertyOptional({ enum: AnnouncementStatus })
  @IsOptional()
  @IsEnum(AnnouncementStatus)
  status?: AnnouncementStatus;

  toDomain(): IUpdateAnnouncementData {
    return {
      ...this,
      tags: this.tags as string[],
    };
  }
}
