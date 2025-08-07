import { Injectable, Logger } from '@nestjs/common';
import {
  Prisma,
  PrismaClient,
} from '../../../../../../../shared/infrastructure/database/postgresql/prisma/generated/prisma/client';
import { Game } from '../../../../../domain/entities/game.entity';
import { GameSearchDto } from '../../../../../application/dtos/game-search.dto';
import { PaginationResponseDto } from '../../../../../../../shared/application/dto/pagination-response.dto';
import { PaginationUtils } from '@shared/src/lib/utils/pagination.utils';

@Injectable()
export class PrismaGameRepository {
  private readonly logger = new Logger(PrismaGameRepository.name);

  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<Game | null> {
    const gameData = await this.prisma.game.findUnique({
      where: { id },
    });

    return gameData ? Game.fromDbModel(gameData) : null;
  }

  async findByIgdbId(igdbId: number): Promise<Game | null> {
    const gameData = await this.prisma.game.findUnique({
      where: { igdbId },
    });

    return gameData ? Game.fromDbModel(gameData) : null;
  }

  async search(query: GameSearchDto): Promise<PaginationResponseDto<Game>> {
    this.logger.debug(
      `searching for ${query.search} with limit ${query.limit} and offset ${query.offset}`
    );
    const searchTerm = query.search?.trim() || '';
    const whereCondition: Prisma.GameWhereInput = searchTerm
      ? {
          OR: [
            { name: { contains: searchTerm, mode: 'insensitive' as const } },
            { slug: { contains: searchTerm, mode: 'insensitive' as const } },
            { alternativeNames: { has: searchTerm.toLowerCase() } },
          ],
        }
      : {};
    const [total, games] = await Promise.all([
      this.prisma.game.count({
        where: whereCondition,
      }),
      this.prisma.game.findMany({
        where: whereCondition,
        orderBy: [{ weightedScore: { sort: 'desc', nulls: 'last' } }],
        take: query.limit,
        skip: query.offset,
      }),
    ]);

    const pagination = PaginationUtils.createPaginationMeta(query.offset, query.limit, total);
    this.logger.debug(`pagination: ${JSON.stringify(pagination)}`);
    return {
      ...pagination,
      data: games.map(game => Game.fromDbModel(game)),
    } as PaginationResponseDto<Game>;
  }

  async save(game: Game): Promise<Game> {
    const { igdbId: gameIgdbId, ...updateData } = {
      igdbId: game.igdbId,
      name: game.name,
      slug: game.slug,
      storyline: game.storyline,
      summary: game.summary,
      firstReleaseDate: game.firstReleaseDate,
      hypes: game.hypes,
      totalRating: game.totalRating,
      totalRatingCount: game.totalRatingCount,
      coverUrl: game.coverUrl,
      alternativeNames: game.alternativeNames,
      genres: game.genres,
      platforms: game.platforms,
      artworkUrls: game.artworkUrls,
      createdAt: game.createdAt,
      updatedAt: game.updatedAt,
    };

    const savedGame = await this.prisma.game.upsert({
      where: { igdbId: gameIgdbId },
      create: {
        igdbId: gameIgdbId,
        ...updateData,
      },
      update: {
        ...updateData,
      },
    });

    return Game.fromDbModel(savedGame);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.game.delete({ where: { id } });
  }

  // ────────────────────────────────
  // 📚 Library-related methods
  // ────────────────────────────────
  async addGameToLibrary(userId: string, gameId: string): Promise<void> {
    await this.prisma.userLibrary.upsert({
      where: {
        userId_gameId: { userId, gameId },
      },
      create: { userId, gameId },
      update: {},
    });
  }

  async removeGameFromLibrary(userId: string, gameId: string): Promise<void> {
    await this.prisma.userLibrary.delete({
      where: {
        userId_gameId: { userId, gameId },
      },
    });
  }

  async isGameInLibrary(userId: string, gameId: string): Promise<boolean> {
    const record = await this.prisma.userLibrary.findUnique({
      where: {
        userId_gameId: { userId, gameId },
      },
      select: { userId: true },
    });
    return !!record;
  }

  async getLibraryGames(
    userId: string,
    options: { limit: number; offset: number }
  ): Promise<PaginationResponseDto<Game>> {
    const { limit = 50, offset = 0 } = options;
    const [total, games] = await Promise.all([
      this.prisma.userLibrary.count({ where: { userId } }),
      this.prisma.userLibrary.findMany({
        where: { userId },
        include: {
          game: true,
        },
        take: limit,
        skip: offset,
        orderBy: {
          game: {
            name: 'asc',
          },
        },
      }),
    ]);

    return {
      ...PaginationUtils.createPaginationMeta(offset, limit, total),
      data: games.map(({ game }) => Game.fromDbModel(game)),
    };
  }
  async findUserGamesByGameIds(userId: string, gameIds: string[]): Promise<string[]> {
    if (gameIds.length === 0) return [];

    const userGames = await this.prisma.userLibrary.findMany({
      where: {
        userId,
        gameId: { in: gameIds },
      },
      select: { gameId: true },
    });

    return userGames.map(ug => ug.gameId);
  }
}
