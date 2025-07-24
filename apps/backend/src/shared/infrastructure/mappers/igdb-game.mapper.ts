import { Game } from '../../../modules/game/domain/entities/game.entity';
import { IGDBGame } from '../external/igdb/igdb.service';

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
      igdbData.alternative_names?.map(an => an.name) || [],
      igdbData.genres?.map(g => g.slug) || [],
      igdbData.platforms?.map(p => p.slug) || [],
      igdbData.artworks?.map(a => a.url) || [],
      igdbData.created_at,
      igdbData.updated_at
    );
  }
}
