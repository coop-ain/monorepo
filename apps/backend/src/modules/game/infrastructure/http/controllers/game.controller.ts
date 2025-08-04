import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SearchGameUseCase } from '../../../application/use-cases/search-game.use-case';
import { PaginationResponseDto } from '@shared/src/lib/dto/pagination-response.dto';
import { GameSearchDto } from '../../../application/dtos/game-search.dto';
import { GameLightDto } from '../../../application/dtos/game-light.dto';
import { Public } from '../../../../../shared/infrastructure/http/decorators/public.decorator';

@ApiTags('Games')
@Controller('games')
export class GameController {
  constructor(private readonly searchGameUseCase: SearchGameUseCase) {}

  @Public()
  @Get('search')
  @ApiOperation({ summary: 'Search games' })
  @ApiQuery({ name: 'search', required: false, description: 'Search query' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of results', example: 20 })
  @ApiQuery({ name: 'offset', required: false, description: 'Pagination offset', example: 0 })
  @ApiResponse({ status: 200, type: [GameLightDto] })
  async searchGames(@Query() query: GameSearchDto): Promise<PaginationResponseDto<GameLightDto>> {
    return await this.searchGameUseCase.execute(query);
  }
}
