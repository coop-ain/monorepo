// apps/backend/src/modules/game/presentation/game.controller.ts
import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SearchGameUseCase } from '../../application/use-cases/search-game.use-case';
import { GameDto } from '../../../../shared/application/dto/game/game.dto';
import { Game } from '../../domain/entities/game.entity';

@ApiTags('games')
@Controller('games')
export class GameController {
  constructor(private readonly searchGameUseCase: SearchGameUseCase) {}

  @Get('search')
  @ApiOperation({ summary: 'Search games' })
  @ApiQuery({ name: 'q', description: 'Search query' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of results', example: 20 })
  @ApiQuery({ name: 'offset', required: false, description: 'Pagination offset', example: 0 })
  @ApiResponse({ status: 200, type: [GameDto] })
  async searchGames(
    @Query('q') query: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number
  ): Promise<GameDto[]> {
    const games = await this.searchGameUseCase.execute({
      query,
      limit: limit ? Number(limit) : undefined,
      offset: offset ? Number(offset) : undefined,
    });

    return games.map(this.toDto);
  }

  private toDto(game: Game): GameDto {
    return {
      id: game.id,
      igdbId: game.igdbId,
      name: game.name,
      slug: game.slug,
      coverUrl: game.coverUrl,
      storyline: game.storyline,
      summary: game.summary,
      firstReleaseDate: game.firstReleaseDate
        ? new Date(game.firstReleaseDate * 1000).toISOString()
        : undefined,
      hypes: game.hypes,
      totalRating: game.totalRating,
      totalRatingCount: game.totalRatingCount,
      alternativeNames: game.alternativeNames,
      genres: game.genres,
      platforms: game.platforms,
      artworkUrls: game.artworkUrls,
      createdAt: game.createdAt ? new Date(game.createdAt * 1000).toISOString() : '',
      updatedAt: game.updatedAt ? new Date(game.updatedAt * 1000).toISOString() : '',
    };
  }
}
