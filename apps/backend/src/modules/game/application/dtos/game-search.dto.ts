import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '@shared/src/lib/dto/pagination-query.dto';

export class GameSearchDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Search query (empty for global search)',
    example: 'minecraft',
  })
  @IsOptional()
  @IsString()
  search?: string = '';
}
