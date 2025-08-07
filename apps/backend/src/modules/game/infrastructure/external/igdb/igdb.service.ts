import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { PaginationResponseDto } from '../../../../../shared/application/dto/pagination-response.dto';

export interface IGDBGame {
  id: number;
  name: string;
  created_at?: number;
  updated_at?: number;
  slug?: string;
  storyline?: string;
  summary?: string;
  first_release_date?: number; // Unix timestamp
  hypes?: number; //Le nombre de j'aime avant la sortie
  alternative_names?: Array<{ name: string }>;
  rating?: number;
  rating_count?: number;
  total_rating?: number;
  total_rating_count?: number;
  aggregated_rating?: number;
  aggregated_rating_count?: number;
  cover?: {
    id: number;
    image_id: number;
    url: string;
  };
  platforms?: Array<{
    id: number;
    slug: string;
    name: string;
    platform_logo?: {
      id: number;
      image_id: number;
      url: string;
    };
    platform_type?: {
      id: number;
      name: string;
    };
  }>;
  genres?: Array<{
    id: number;
    slug: string;
    name: string;
  }>;
  artworks?: Array<{
    id: number;
    artwork_type: number;
    image_id: number;
    url: string;
  }>;
}

type IGDBSearchMultiResponse = [
  { name: 'Count of Games found'; count: number },
  {
    name: 'Game Search';
    result: IGDBGame[];
  },
];

export interface IGDBSearchParams {
  //https://api-docs.igdb.com/#pagination
  search: string;
  //the max limit is 500
  limit?: number;
  offset?: number;
}

@Injectable()
export class IGDBService {
  private readonly logger = new Logger(IGDBService.name);
  private readonly baseUrl: string;

  private accessToken?: string;
  private tokenExpiresAt?: Date;

  private LOGO_ARTWORKS = [5, 6, 7];

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService
  ) {
    this.baseUrl = this.configService.get<string>('IGDB_BASE_URL');
    this.accessToken = this.configService.get<string>('IGDB_ACCESS_TOKEN');
    const expiresAtString = this.configService.get<string>('IGDB_TOKEN_EXPIRES_AT');
    if (expiresAtString) {
      this.tokenExpiresAt = new Date(expiresAtString);
    }
  }

  async searchGames(params: IGDBSearchParams): Promise<PaginationResponseDto<IGDBGame>> {
    const { search, limit = 20, offset = 0 } = params;

    const query = this.buildMultiSearchQuery(params);

    try {
      const response: IGDBSearchMultiResponse = await this.makeRequest<IGDBSearchMultiResponse>(
        '/multiquery',
        query
      );

      const total = response[0].count;
      const page = Math.floor(offset / limit) + 1;
      const totalPages = Math.ceil(total / limit);

      this.logger.log(`IGDB search: "${search}" returned ${total} games`);

      return {
        total,
        data: this.addImagesUrlToGames(response[1].result),
        page,
        limit,
        offset,
        totalPages,
        hasMore: offset + limit < total,
      };
    } catch (error) {
      this.logger.error(`IGDB search failed: ${error.message}`);
      throw new Error(`Failed to search games: ${error.message}`);
    }
  }

  async getGameById(igdbId: number): Promise<IGDBGame | null> {
    const query = this.buildGetByIdQuery(igdbId);
    try {
      const response: IGDBGame[] = await this.makeRequest<IGDBGame[]>('/games', query);
      return response.length > 0 ? this.addImagesUrlToGames(response)[0] : null;
    } catch (error) {
      this.logger.error(`IGDB get game failed: ${error.message}`);
      return null;
    }
  }

  public addImagesUrlToGames(games: IGDBGame[]): IGDBGame[] {
    if (!games) return [];
    return games.map(game => ({
      ...game,
      cover: game.cover
        ? {
            ...game.cover,
            url: this.getFullImageUrl(game.cover.image_id),
          }
        : undefined,
      artworks: game.artworks
        ?.filter(a => !this.LOGO_ARTWORKS.includes(a.artwork_type))
        .sort((a, b) => {
          if (a.artwork_type !== b.artwork_type) {
            return a.artwork_type - b.artwork_type;
          }
          return a.id - b.id;
        })
        .map(artwork => ({
          ...artwork,
          url: this.getFullImageUrl(artwork.image_id),
        })),
      platforms: game.platforms?.map(platform => ({
        ...platform,
        platform_logo: platform.platform_logo
          ? {
              ...platform.platform_logo,
              url: this.getFullImageUrl(platform.platform_logo.image_id),
            }
          : undefined,
      })),
    }));
  }

  private getGameFields(): string {
    return `name,slug,storyline,summary,first_release_date,hypes,
      created_at,updated_at,
      alternative_names.name,
      rating,rating_count,
      total_rating, total_rating_count,
      aggregated_rating,aggregated_rating_count,
      genres.slug, genres.name,
      platforms.slug, platforms.name,platforms.platform_logo.image_id, platforms.platform_type.name,
      cover.image_id,artworks.image_id, artworks.artwork_type`;
  }

  private getGamePlatforms(): string {
    //  6: PC (Microsoft Windows)
    //  14: Mac
    //  48: PlayStation 4
    //  49: Xbox One
    //  130: Nintendo Switch
    //  167: PlayStation 5
    //  169: Xbox Series X|S
    //  508: Nintendo Switch 2
    return `(167,48,130,6,49,169,14,508)`;
  }

  private getGameAdditionalFilters(): string {
    return `& game_modes != 1
      & parent_game = null
      & version_parent = null`;
  }

  private getGameSearchByNameFilter(search: string): string {
    return `& (slug ~ *"${search}"* | name ~ *"${search}"* | alternative_names.name ~ *"${search}"*)`;
  }

  private buildMultiSearchQuery(params: IGDBSearchParams): string {
    const { search, limit = 20, offset = 0 } = params;
    return `
      query games/count "Count of Games found" {
      where platforms = ${this.getGamePlatforms()}
      ${this.getGameAdditionalFilters()}
      ${this.getGameSearchByNameFilter(search)}
      ;
      };

      query games "Game Search" {
      fields ${this.getGameFields()};
      where platforms = ${this.getGamePlatforms()}
      ${this.getGameAdditionalFilters()}
      ${this.getGameSearchByNameFilter(search)}
      ;
      sort total_rating_count desc;
      limit ${limit};
      offset ${offset};
      };
    `;
  }

  private buildGetByIdQuery(igdbId: number): string {
    return `
      fields ${this.getGameFields()};
      where platforms = ${this.getGamePlatforms()}
      ${this.getGameAdditionalFilters()}
      & id = ${igdbId}
      ;
    `;
  }

  private getFullImageUrl(image_id: number): string {
    //https://api-docs.igdb.com/#images
    return `https://images.igdb.com/igdb/image/upload/t_original/${image_id}.jpg`;
  }

  private async ensureValidToken(): Promise<void> {
    if (this.isTokenValid()) {
      return;
    }

    await this.refreshToken();
  }

  private isTokenValid(): boolean {
    return !!(this.accessToken && this.tokenExpiresAt && this.tokenExpiresAt > new Date());
  }

  private async refreshToken(): Promise<void> {
    const tokenUrl = 'https://id.twitch.tv/oauth2/token';

    const params = new URLSearchParams({
      client_id: this.configService.get<string>('IGDB_CLIENT_ID'),
      client_secret: this.configService.get<string>('IGDB_CLIENT_SECRET'),
      grant_type: 'client_credentials',
    });

    try {
      const response = await firstValueFrom(
        this.httpService.post(tokenUrl, params, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        })
      );

      this.accessToken = response.data.access_token;
      this.tokenExpiresAt = new Date(Date.now() + response.data.expires_in * 1000);
      this.logger.log('IGDB token refreshed successfully');
      this.logger.log(`Token expires at: ${this.tokenExpiresAt.toISOString()}`);
    } catch (error) {
      this.logger.error('Failed to refresh IGDB token', error);
      throw new Error('IGDB authentication failed');
    }
  }

  private async makeRequest<T>(endpoint: string, query: string): Promise<T> {
    await this.ensureValidToken();
    const response = await firstValueFrom(
      this.httpService.post(`${this.baseUrl}${endpoint}`, query, {
        headers: {
          'Client-ID': this.configService.get<string>('IGDB_CLIENT_ID'),
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'text/plain',
        },
      })
    );

    return response.data as T;
  }
}
