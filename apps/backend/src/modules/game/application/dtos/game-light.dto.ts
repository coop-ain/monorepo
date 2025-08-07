import { ApiProperty } from '@nestjs/swagger';
import { Game } from '../../domain/entities/game.entity';
import { IGameLight } from '@shared/src/lib/interfaces/game/game-light.interface';

export class GameLightDto implements IGameLight {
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

  static fromEntity(game: Game, isInUserLibrary?: boolean): GameLightDto {
    return {
      id: game.id,
      igdbId: game.igdbId,
      name: game.name,
      coverUrl: this.optimizeCoverUrl(game.coverUrl),
      isInUserLibrary,
    };
  }

  static fromEntities(games: Game[]): GameLightDto[] {
    return games.map(game => this.fromEntity(game));
  }

  // Remplace t_original par t_cover_big pour optimiser les performances dans les listes
  public static optimizeCoverUrl(coverUrl: string | undefined | null): string {
    if (!coverUrl) return '';
    return coverUrl.replace('t_original', 't_cover_big');
  }
}
