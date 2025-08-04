import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { IGameSearch } from '@shared/src/lib/interfaces/game/game-search.interface';
import { PaginationQueryDto } from '@shared/src/lib/dto/pagination-query.dto';

export class GameSearchDto extends PaginationQueryDto implements IGameSearch {
  @ApiPropertyOptional({
    description: 'Search query (empty for global search)',
    example: 'minecraft',
  })
  @IsOptional()
  @IsString()
  search?: string = '';
}
