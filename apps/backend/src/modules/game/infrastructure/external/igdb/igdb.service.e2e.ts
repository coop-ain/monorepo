import { Injectable, Logger } from '@nestjs/common';
import { PaginationResponseDto } from '../../../../../shared/application/dto/pagination-response.dto';
import { IGDBGame, IGDBSearchParams } from './igdb.service';

@Injectable()
export class E2EIGDBService {
  private readonly logger = new Logger(E2EIGDBService.name);

  // Données de test statiques (reprises du frontend-e2e)
  private readonly mockGames: IGDBGame[] = [
    {
      id: 1,
      name: 'Cyberpunk 2077',
      created_at: 1607558400, // Timestamp de création
      updated_at: 1607558400, // Timestamp de mise à jour
      slug: 'cyberpunk-2077',
      summary: 'Open-world, action-adventure story set in Night City.',
      storyline: 'You play as V, a mercenary in Night City.',
      first_release_date: 1607558400, // 2020-12-10
      hypes: 150, // Nombre de hypes
      rating: 85,
      rating_count: 1000,
      total_rating: 78,
      total_rating_count: 5000,
      aggregated_rating: 80,
      aggregated_rating_count: 300,
      cover: {
        id: 1001,
        image_id: 123456,
        url: 'https://images.igdb.com/igdb/image/upload/t_original/123456.jpg',
      },
      genres: [
        { id: 12, slug: 'role-playing-rpg', name: 'Role-playing (RPG)' },
        { id: 5, slug: 'shooter', name: 'Shooter' },
      ],
      platforms: [
        {
          id: 6,
          slug: 'win',
          name: 'PC (Microsoft Windows)',
          platform_logo: {
            id: 2001,
            image_id: 654321,
            url: 'https://images.igdb.com/igdb/image/upload/t_original/654321.jpg',
          },
        },
        {
          id: 48,
          slug: 'ps4',
          name: 'PlayStation 4',
        },
      ],
      artworks: [
        {
          id: 3001,
          artwork_type: 1,
          image_id: 789012,
          url: 'https://images.igdb.com/igdb/image/upload/t_original/789012.jpg',
        },
      ],
    },
    {
      id: 2,
      name: 'The Witcher 3: Wild Hunt',
      created_at: 1431993600,
      updated_at: 1431993600,
      slug: 'the-witcher-3-wild-hunt',
      summary: 'RPG set in a fantasy world with monsters and magic.',
      storyline: 'Geralt of Rivia searches for his adopted daughter Ciri.',
      first_release_date: 1431993600, // 2015-05-19
      hypes: 200,
      rating: 95,
      rating_count: 2500,
      total_rating: 93,
      total_rating_count: 8000,
      aggregated_rating: 92,
      aggregated_rating_count: 500,
      cover: {
        id: 1002,
        image_id: 234567,
        url: 'https://images.igdb.com/igdb/image/upload/t_original/234567.jpg',
      },
      genres: [
        { id: 12, slug: 'role-playing-rpg', name: 'Role-playing (RPG)' },
        { id: 31, slug: 'adventure', name: 'Adventure' },
      ],
      platforms: [
        {
          id: 6,
          slug: 'win',
          name: 'PC (Microsoft Windows)',
        },
        {
          id: 48,
          slug: 'ps4',
          name: 'PlayStation 4',
        },
        {
          id: 130,
          slug: 'switch',
          name: 'Nintendo Switch',
        },
      ],
    },
    {
      id: 3,
      name: 'Elden Ring',
      created_at: 1645747200,
      updated_at: 1645747200,
      slug: 'elden-ring',
      summary: 'Action RPG developed by FromSoftware.',
      storyline: 'Explore the Lands Between and become the Elden Lord.',
      first_release_date: 1645747200, // 2022-02-25
      hypes: 180,
      rating: 96,
      rating_count: 1800,
      total_rating: 95,
      total_rating_count: 6500,
      aggregated_rating: 94,
      aggregated_rating_count: 400,
      cover: {
        id: 1003,
        image_id: 345678,
        url: 'https://images.igdb.com/igdb/image/upload/t_original/345678.jpg',
      },
      genres: [
        { id: 12, slug: 'role-playing-rpg', name: 'Role-playing (RPG)' },
        { id: 25, slug: 'hack-and-slash-beat-em-up', name: "Hack and slash/Beat 'em up" },
      ],
      platforms: [
        {
          id: 6,
          slug: 'win',
          name: 'PC (Microsoft Windows)',
        },
        {
          id: 167,
          slug: 'ps5',
          name: 'PlayStation 5',
        },
        {
          id: 169,
          slug: 'xboxseriesx',
          name: 'Xbox Series X|S',
        },
      ],
    },
    {
      id: 4,
      name: 'Minecraft',
      created_at: 1289433600,
      updated_at: 1289433600,
      slug: 'minecraft',
      summary: 'Sandbox game focused on creativity and building.',
      storyline: 'Build and explore infinite procedurally generated worlds.',
      first_release_date: 1289433600, // 2010-11-18
      hypes: 100,
      rating: 83,
      rating_count: 3000,
      total_rating: 85,
      total_rating_count: 10000,
      aggregated_rating: 84,
      aggregated_rating_count: 600,
      cover: {
        id: 1004,
        image_id: 456789,
        url: 'https://images.igdb.com/igdb/image/upload/t_original/456789.jpg',
      },
      genres: [
        { id: 13, slug: 'simulator', name: 'Simulator' },
        { id: 31, slug: 'adventure', name: 'Adventure' },
      ],
      platforms: [
        {
          id: 6,
          slug: 'win',
          name: 'PC (Microsoft Windows)',
        },
        {
          id: 130,
          slug: 'switch',
          name: 'Nintendo Switch',
        },
        {
          id: 14,
          slug: 'mac',
          name: 'Mac',
        },
      ],
    },
    {
      id: 5,
      name: 'Grand Theft Auto V',
      created_at: 1379376000,
      updated_at: 1379376000,
      slug: 'grand-theft-auto-v',
      summary: 'Open world action-adventure game set in Los Santos.',
      storyline:
        'Three protagonists commit heists while under pressure from criminals and corrupt officials.',
      first_release_date: 1379376000, // 2013-09-17
      hypes: 220,
      rating: 97,
      rating_count: 4000,
      total_rating: 96,
      total_rating_count: 12000,
      aggregated_rating: 95,
      aggregated_rating_count: 700,
      cover: {
        id: 1005,
        image_id: 567890,
        url: 'https://images.igdb.com/igdb/image/upload/t_original/567890.jpg',
      },
      genres: [
        { id: 31, slug: 'adventure', name: 'Adventure' },
        { id: 5, slug: 'shooter', name: 'Shooter' },
      ],
      platforms: [
        {
          id: 6,
          slug: 'win',
          name: 'PC (Microsoft Windows)',
        },
        {
          id: 48,
          slug: 'ps4',
          name: 'PlayStation 4',
        },
        {
          id: 167,
          slug: 'ps5',
          name: 'PlayStation 5',
        },
      ],
    },
  ];

  async searchGames(params: IGDBSearchParams): Promise<PaginationResponseDto<IGDBGame>> {
    this.logger.log(`E2E IGDB search: "${params.search}"`);

    const { search = '', limit = 20, offset = 0 } = params;

    // Filtrer les jeux selon la recherche
    const filteredGames = search
      ? this.mockGames.filter(
          game =>
            game.name.toLowerCase().includes(search.toLowerCase()) ||
            game.slug?.toLowerCase().includes(search.toLowerCase())
        )
      : this.mockGames;

    // Pagination
    const paginatedGames = filteredGames.slice(offset, offset + limit);
    const total = filteredGames.length;
    const page = Math.floor(offset / limit) + 1;
    const totalPages = Math.ceil(total / limit);

    this.logger.log(`E2E IGDB search returned ${total} games (showing ${paginatedGames.length})`);

    return {
      total,
      data: paginatedGames,
      page,
      limit,
      offset,
      totalPages,
      hasMore: offset + limit < total,
    };
  }

  async getGameById(igdbId: number): Promise<IGDBGame | null> {
    this.logger.log(`E2E IGDB get game by ID: ${igdbId}`);

    return this.mockGames.find(game => game.id === igdbId) || null;
  }

  // Méthode pour compatibilité avec le vrai service
  public addImagesUrlToGames(games: IGDBGame[]): IGDBGame[] {
    // Les URLs sont déjà incluses dans nos données mock
    return games;
  }
}
