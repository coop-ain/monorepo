import { Injectable, Logger } from '@nestjs/common';
import { Prisma, PrismaClient } from '../prisma/generated/prisma/client';
import { Game } from '../../../../../modules/game/domain/entities/game.entity';
import { GameSearchDto } from '../../../../../modules/game/application/dtos/game-search.dto';
import { PaginationResponseDto } from '@shared/src/lib/dto/pagination-response.dto';
import { PaginationUtils } from '@shared/src/lib/utils/pagination.utils';

export const POSTGRES_GAME_REPOSITORY = Symbol('POSTGRES_GAME_REPOSITORY');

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
        orderBy: [
          { totalRatingCount: { sort: 'desc', nulls: 'last' } },
          { totalRating: { sort: 'desc', nulls: 'last' } },
        ],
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
    const { igdbId, ...updateData } = {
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
      where: { igdbId: game.igdbId },
      create: {
        igdbId: game.igdbId,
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
}
