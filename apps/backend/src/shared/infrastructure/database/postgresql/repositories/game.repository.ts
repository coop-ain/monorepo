import { IGameRepository } from '../../../../../modules/game/domain/ports/game.repository.interface';
import { Injectable } from '@nestjs/common';
import { PrismaClient } from '../prisma/generated/prisma/client';
import { Game } from '../../../../../modules/game/domain/entities/game.entity';
import { GameModel } from '../prisma/generated/prisma/models/Game';

export const POSTGRES_GAME_REPOSITORY = Symbol('POSTGRES_GAME_REPOSITORY');

@Injectable()
export class PrismaGameRepository implements IGameRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<Game | null> {
    const gameData = await this.prisma.game.findUnique({
      where: { id },
    });

    return gameData ? this.toDomain(gameData) : null;
  }

  async findByIgdbId(igdbId: number): Promise<Game | null> {
    const gameData = await this.prisma.game.findUnique({
      where: { igdbId },
    });

    return gameData ? this.toDomain(gameData) : null;
  }

  async search(query: string, limit = 20, offset = 0): Promise<Game[]> {
    const games = await this.prisma.game.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { alternativeNames: { has: query } },
        ],
      },
      take: limit,
      skip: offset,
      orderBy: { name: 'asc' },
    });

    return games.map(game => this.toDomain(game));
  }

  async save(game: Game): Promise<Game> {
    const savedGame = await this.prisma.game.upsert({
      where: { igdbId: game.igdbId },
      create: {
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
        createdAt: Math.floor(Date.now() / 1000),
        updatedAt: Math.floor(Date.now() / 1000),
      },
      update: {
        name: game.name,
        storyline: game.storyline,
        summary: game.summary,
        firstReleaseDate: game.firstReleaseDate,
        hypes: game.hypes,
        totalRating: game.totalRating,
        totalRatingCount: game.totalRatingCount,
        coverUrl: game.coverUrl,
      },
    });

    return this.toDomain(savedGame);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.game.delete({ where: { id } });
  }

  private toDomain(gameData: GameModel): Game {
    return new Game(
      gameData.id,
      gameData.igdbId,
      gameData.name,
      gameData.slug,
      gameData.coverUrl,
      gameData.storyline,
      gameData.summary,
      gameData.firstReleaseDate,
      gameData.hypes,
      gameData.totalRating,
      gameData.totalRatingCount,
      gameData.alternativeNames || [],
      gameData.genres || [],
      gameData.platforms || [],
      gameData.artworkUrls || [],
      gameData.createdAt,
      gameData.updatedAt
    );
  }
}
