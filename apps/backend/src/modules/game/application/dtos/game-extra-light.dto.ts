import { ApiProperty } from '@nestjs/swagger';
import { Game } from '../../domain/entities/game.entity';
import { PrismaGameExtraLight } from '../../../announcement/infrastructure/persistance/database/postgres/announcement-query.repository';
import { DtoFor } from '../../../../shared/application/dto/dto.types';
import { IGameExtraLight } from '@shared/src/lib/interfaces/game/game-extra-light.interface';

export class GameExtraLightDto implements DtoFor<IGameExtraLight> {
  @ApiProperty()
  id: string;

  @ApiProperty()
  igdbId: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  coverUrl: string;

  static fromEntity(game: Game): GameExtraLightDto {
    return {
      id: game.id,
      igdbId: game.igdbId,
      name: game.name,
      coverUrl: game.coverUrl,
    };
  }

  static fromPrisma(game: PrismaGameExtraLight): GameExtraLightDto {
    return {
      id: game.id,
      igdbId: game.igdbId,
      name: game.name,
      coverUrl: game.coverUrl,
    };
  }
}
