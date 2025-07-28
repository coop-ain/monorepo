import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SearchGameUseCase } from '../../../application/use-cases/search-game.use-case';
import { GameDto } from '../../../application/dtos/game.dto';
import { PaginationResponseDto } from '@shared/src/lib/dto/pagination-response.dto';
import { Game } from '../../../domain/entities/game.entity';
import { GameSearchDto } from '../../../application/dtos/game-search.dto';

@ApiTags('games')
@Controller('games')
export class GameController {
  constructor(private readonly searchGameUseCase: SearchGameUseCase) {}

  @Get('search')
  @ApiOperation({ summary: 'Search games' })
  @ApiQuery({ name: 'search', required: false, description: 'Search query' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of results', example: 20 })
  @ApiQuery({ name: 'offset', required: false, description: 'Pagination offset', example: 0 })
  @ApiResponse({ status: 200, type: [GameDto] })
  async searchGames(@Query() query: GameSearchDto): Promise<PaginationResponseDto<Game>> {
    return await this.searchGameUseCase.execute(query);
  }
}
