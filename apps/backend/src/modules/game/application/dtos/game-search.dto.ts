import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../../../shared/application/dto/pagination-query.dto';
import { IGameSearch } from '@shared/src';

export class GameSearchDto extends PaginationQueryDto implements IGameSearch {
  @ApiPropertyOptional({
    description: 'Search query (empty for global search)',
    example: 'minecraft',
  })
  @IsOptional()
  @IsString()
  search?: string = '';
}
