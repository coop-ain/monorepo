import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { AnnouncementTag } from '@shared/src/lib/enums/AnnouncementTag.enum';
import { AnnouncementStatus } from '@shared/src/lib/enums/AnnouncementStatus.enum';
import { DtoFor } from '../../../../shared/application/dto/dto.types';
import { IAnnouncementFilters } from '@shared/src/lib/interfaces/announcement/announcement-filter.interface';

export class AnnouncementFiltersDto implements DtoFor<IAnnouncementFilters> {
  @ApiPropertyOptional({ minimum: 1, maximum: 100, default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 20;

  @ApiPropertyOptional({ minimum: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number = 0;

  @ApiPropertyOptional({ type: [String], enum: AnnouncementTag })
  @IsOptional()
  @IsArray()
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  @IsEnum(AnnouncementTag, { each: true })
  tags?: AnnouncementTag[];

  @ApiPropertyOptional({ type: [String], enum: AnnouncementStatus })
  @IsOptional()
  @IsArray()
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  @IsEnum(AnnouncementStatus, { each: true })
  statuses?: AnnouncementStatus[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: ['createdAt', 'sessionDate', 'nbWantedPlayers'] })
  @IsOptional()
  @IsEnum(['createdAt', 'sessionDate', 'nbWantedPlayers'])
  sortBy?: 'createdAt' | 'sessionDate' | 'nbWantedPlayers';

  @ApiPropertyOptional({ enum: ['asc', 'desc'] })
  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortDirection?: 'asc' | 'desc';
}
