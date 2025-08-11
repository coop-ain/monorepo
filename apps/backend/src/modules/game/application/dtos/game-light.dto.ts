import { ApiProperty } from '@nestjs/swagger';
import { Game } from '../../domain/entities/game.entity';
import { IGameLight } from '@shared/src/lib/interfaces/game/game-light.interface';
import { DtoFor } from '../../../../shared/application/dto/dto.types';
import { PrismaLibrary } from '../../../user/infrastructure/persistance/postgres/repositories/library-query.repository';

export class GameLightDto implements DtoFor<IGameLight> {
  @ApiProperty({
    description: 'Game ID',
    example: 'cm1abc123def456',
  })
  id: string;

  @ApiProperty({
    description: 'IGDB ID',
    example: 1942,
  })
  igdbId: number;

  @ApiProperty({
    description: 'Game name',
    example: 'The Witcher 3: Wild Hunt',
  })
  name: string;

  @ApiProperty({
    description: 'Cover image URL',
    example: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1r6x.jpg',
  })
  coverUrl?: string;

  @ApiProperty({
    description:
      'true if user added the game in its library, false otherwise. Optional only for connected users',
    example: true,
  })
  isInUserLibrary?: boolean;

  @ApiProperty({
    description: 'Number of active announcements for this game.',
    example: 12,
  })
  nbActiveAnnouncements: number;

  static fromEntity(game: Game, isInUserLibrary?: boolean): GameLightDto {
    return {
      id: game.id,
      igdbId: game.igdbId,
      name: game.name,
      coverUrl: this.optimizeCoverUrl(game.coverUrl),
      isInUserLibrary,
      nbActiveAnnouncements: 0,
    };
  }

  static fromEntities(games: Game[]): GameLightDto[] {
    return games.map(game => this.fromEntity(game));
  }

  static fromPrismaLibrary(libraryItem: PrismaLibrary, callerId?: string): GameLightDto {
    return {
      id: libraryItem.game.id,
      igdbId: libraryItem.game.igdbId,
      name: libraryItem.game.name,
      coverUrl: libraryItem.game.coverUrl,
      isInUserLibrary: callerId ? libraryItem.userId === callerId : false,
      nbActiveAnnouncements: libraryItem.game._count.announcements,
    };
  }

  // Remplace t_original par t_cover_big pour optimiser les performances dans les listes
  public static optimizeCoverUrl(coverUrl: string | undefined | null): string {
    if (!coverUrl) return '';
    return coverUrl.replace('t_original', 't_cover_big');
  }
}
