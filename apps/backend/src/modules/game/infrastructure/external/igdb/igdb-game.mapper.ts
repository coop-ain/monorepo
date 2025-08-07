import { Game } from '../../../domain/entities/game.entity';
import { IGDBGame } from './igdb.service';
import { PaginationResponseDto } from '../../../../../shared/application/dto/pagination-response.dto';

export class IgdbGameMapper {
  static toDomain(igdbData: IGDBGame): Game {
    return new Game(
      '', // ID généré par Prisma
      igdbData.id,
      igdbData.name,
      igdbData.slug || '',
      igdbData.cover?.url || '',
      igdbData.storyline,
      igdbData.summary,
      igdbData.first_release_date,
      igdbData.hypes,
      igdbData.total_rating,
      igdbData.total_rating_count,
      null,
      igdbData.alternative_names?.map(an => an.name.toLowerCase()) || [],
      igdbData.genres?.map(g => g.slug) || [],
      igdbData.platforms?.map(p => p.slug) || [],
      igdbData.artworks?.map(a => a.url) || [],
      igdbData.created_at,
      igdbData.updated_at
    );
  }

  static toPaginatedDomain(
    igdbPagination: PaginationResponseDto<IGDBGame>
  ): PaginationResponseDto<Game> {
    return {
      total: igdbPagination.total,
      data: igdbPagination.data.map(game => this.toDomain(game)),
      page: igdbPagination.page,
      limit: igdbPagination.limit,
      offset: igdbPagination.offset,
      totalPages: igdbPagination.totalPages,
      hasMore: igdbPagination.hasMore,
    };
  }
}
