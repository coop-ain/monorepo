import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { IPagination } from '@shared/src/lib/interfaces/pagination.interface';

export class PaginationQueryDto implements IPagination {
  @ApiPropertyOptional({
    description: 'Number of elements per page',
    minimum: 1,
    maximum: 500,
    default: 20,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  limit?: number = 20;

  @ApiPropertyOptional({
    description: 'Number of elements to skip',
    minimum: 0,
    default: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number = 0;
}
