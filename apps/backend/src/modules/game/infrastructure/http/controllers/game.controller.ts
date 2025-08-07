import { Controller, Get, Param, ParseIntPipe, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SearchGameUseCase } from '../../../application/use-cases/search-game.use-case';
import { PaginationResponseDto } from '../../../../../shared/application/dto/pagination-response.dto';
import { GameSearchDto } from '../../../application/dtos/game-search.dto';
import { GameLightDto } from '../../../application/dtos/game-light.dto';
import { Public } from '../../../../../shared/infrastructure/http/decorators/public.decorator';
import { GameDto } from '../../../application/dtos/game.dto';
import { ShowGameDetailsUseCase } from '../../../application/use-cases/show-game-details.use-case';
import { OptionalJwtCookieGuard } from '../../../../../shared/infrastructure/http/guards/optional-jwt-cookie.guard';
import { GetOptionalUser } from '../../../../../shared/infrastructure/http/decorators/get-optional-connected-user.decorator';
import { ConnectedUser } from '../../../../../shared/infrastructure/http/decorators/get-connected-user.decorator';

@ApiTags('Games')
@Controller('games')
export class GameController {
  constructor(
    private readonly searchGameUseCase: SearchGameUseCase,
    private readonly showGameDetailsUseCase: ShowGameDetailsUseCase
  ) {}

  @Public()
  @UseGuards(OptionalJwtCookieGuard)
  @Get('search')
  @ApiOperation({ summary: 'Search games' })
  @ApiQuery({ name: 'search', required: false, description: 'Search query' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of results', example: 20 })
  @ApiQuery({ name: 'offset', required: false, description: 'Pagination offset', example: 0 })
  @ApiResponse({ status: 200, type: [GameLightDto] })
  async searchGames(
    @Query() query: GameSearchDto,
    @GetOptionalUser() user?: ConnectedUser
  ): Promise<PaginationResponseDto<GameLightDto>> {
    return await this.searchGameUseCase.execute(query, user);
  }

  @Public()
  @UseGuards(OptionalJwtCookieGuard)
  @Get(':igdbId')
  @ApiOperation({ summary: 'Get a game by IGDB ID' })
  @ApiParam({ name: 'igdbId', type: Number, description: 'The IGDB ID of the game' })
  @ApiResponse({ status: 200, description: 'Game details', type: GameDto })
  @ApiResponse({ status: 400, description: 'Invalid IGDB ID provided' })
  @ApiResponse({ status: 404, description: 'Game not found' })
  async getGameById(
    @Param('igdbId', ParseIntPipe) igdbId: number,
    @GetOptionalUser() user?: ConnectedUser
  ): Promise<GameDto> {
    return await this.showGameDetailsUseCase.execute(igdbId, user);
  }
}
