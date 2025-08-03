import { ApiProperty } from '@nestjs/swagger';
import { Game } from '../../domain/entities/game.entity';
import { IGameLight } from '@shared/src/lib/interfaces/game-light.interface';

export class GameLightDto implements IGameLight {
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
  coverUrl: string;

  static fromEntity(game: Game): GameLightDto {
    return {
      igdbId: game.igdbId,
      name: game.name,
      coverUrl: game.coverUrl,
    };
  }

  static fromEntities(games: Game[]): GameLightDto[] {
    return games.map(game => this.fromEntity(game));
  }
}
