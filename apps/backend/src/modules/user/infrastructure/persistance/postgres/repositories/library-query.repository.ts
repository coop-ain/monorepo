import { Injectable } from '@nestjs/common';
import { PrismaClient } from '../../../../../../shared/infrastructure/database/postgresql/prisma/generated/prisma/client';
import { ILibraryQueryHandler } from '../../../../application/ports/library-query.handler';
import { GameLightDto } from '../../../../../game/application/dtos/game-light.dto';
import { PaginationResponseDto } from '../../../../../../shared/application/dto/pagination-response.dto';
import { Utils } from '../../../../../../shared/utils/utils';
import {
  UserLibraryGetPayload,
  UserLibraryInclude,
} from '../../../../../../shared/infrastructure/database/postgresql/prisma/generated/prisma/models/UserLibrary';

const LIBRARY_INCLUDES = {
  game: {
    include: {
      _count: {
        select: {
          announcements: {
            where: {
              status: 'OPEN',
              sessionDate: {
                gt: Math.floor(Date.now() / 1000), // exclure closed
              },
            },
          },
        },
      },
    },
  },
} as const satisfies UserLibraryInclude;
export type PrismaLibrary = UserLibraryGetPayload<{
  include: typeof LIBRARY_INCLUDES;
}>;

@Injectable()
export class PrismaLibraryQueryRepository implements ILibraryQueryHandler {
  constructor(private readonly prisma: PrismaClient) {}

  async findUserLibrary(
    userId: string,
    options: { limit: number; offset: number }
  ): Promise<PaginationResponseDto<GameLightDto>> {
    const { limit = 50, offset = 0 } = options;
    const [total, userLibraryItems] = await Promise.all([
      this.prisma.userLibrary.count({ where: { userId } }),
      this.prisma.userLibrary.findMany({
        where: { userId },
        include: LIBRARY_INCLUDES,
        take: limit,
        skip: offset,
        orderBy: {
          game: {
            name: 'asc',
          },
        },
      }),
    ]);
    return Utils.buildPaginationResponseDto(userLibraryItems, total, offset, limit, game =>
      GameLightDto.fromPrismaLibrary(game, userId)
    );
  }
}
