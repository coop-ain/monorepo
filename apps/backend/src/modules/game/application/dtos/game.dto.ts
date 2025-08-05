import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Game } from '../../domain/entities/game.entity';
import { IGame } from '@shared/src/lib/interfaces/game/game.interface';
import { GameLightDto } from './game-light.dto';

export class GameDto implements IGame {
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

  @ApiPropertyOptional({
    description: 'Average rating score',
    example: 92,
  })
  score?: number;

  @ApiProperty({
    description: 'Alternative names',
    example: ['Witcher 3', 'TW3'],
    type: [String],
  })
  alternativeNames?: string[];

  @ApiProperty({
    description: 'Artwork image URLs',
    example: [
      'https://images.igdb.com/igdb/image/upload/t_1080p/ar1abc.jpg',
      'https://images.igdb.com/igdb/image/upload/t_1080p/ar2def.jpg',
    ],
    type: [String],
  })
  artworkUrls?: string[];

  @ApiProperty({
    description:
      'true if user added the game in its library, false otherwise. Optional only for connected users',
    example: true,
  })
  isInUserLibrary?: boolean;

  static fromEntity(game: Game, isInUserLibrary?: boolean): GameDto {
    return {
      id: game.id,
      igdbId: game.igdbId,
      name: game.name,
      coverUrl: GameLightDto.optimizeCoverUrl(game.coverUrl),
      score: this.percentScore(game.weightedScore),
      alternativeNames: game.alternativeNames,
      artworkUrls: game.artworkUrls,
      isInUserLibrary,
    };
  }

  private static percentScore(score: number | undefined | null): number | undefined {
    if (!score) return undefined;
    return Math.round(score * 100);
  }
}
