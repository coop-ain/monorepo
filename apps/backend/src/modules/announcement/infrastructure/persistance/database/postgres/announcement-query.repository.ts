import { Injectable } from '@nestjs/common';

import { PrismaClient } from '../../../../../../shared/infrastructure/database/postgresql/prisma/generated/prisma/client';
import { IAnnouncementFilters } from '@shared/src/lib/interfaces/announcement/announcement-filter.interface';
import { Utils } from '../../../../../../shared/utils/utils';
import { AnnouncementFiltersDto } from '../../../../application/dto/announcement-filters.dto';
import { AnnouncementWithRelationsDto } from '../../../../application/dto/announcement-with-relations.dto';
import { PaginationResponseDto } from '../../../../../../shared/application/dto/pagination-response.dto';
import { AnnouncementStatus } from '@shared/src/lib/enums/AnnouncementStatus.enum';
import { Announcement } from '../../../../domain/entities/announcement.entity';
import { AnnouncementDto } from '../../../../application/dto/announcement.dto';
import { PublicUserDto } from '../../../../../user/application/dto/public-user.dto';
import { GameExtraLightDto } from '../../../../../game/application/dtos/game-extra-light.dto';
import { AnnouncementTag } from '@shared/src/lib/enums/AnnouncementTag.enum';
import {
  AnnouncementGetPayload,
  AnnouncementInclude,
  AnnouncementOrderByWithRelationInput,
  AnnouncementWhereInput,
} from '../../../../../../shared/infrastructure/database/postgresql/prisma/generated/prisma/models/Announcement';
import { GameGetPayload } from '../../../../../../shared/infrastructure/database/postgresql/prisma/generated/prisma/models/Game';
import { UserGetPayload } from '../../../../../../shared/infrastructure/database/postgresql/prisma/generated/prisma/models/User';
import { IAnnouncementQueryHandler } from '../../../../application/ports/announcement-query.handler';
import { AnnouncementLightDto } from '../../../../application/dto/announcement-light.dto';
import { DiscordChannelQueryModel } from '../../../../application/models/discord-channel-query.model';

const USER_PUBLIC_SELECT = {
  id: true,
  discordId: true,
  avatar: true,
  globalName: true,
  username: true,
  description: true,
  isStreamer: true,
} as const;

const GAME_EXTRA_LIGHT_SELECT = {
  id: true,
  igdbId: true,
  name: true,
  coverUrl: true,
} as const;

const ANNOUNCEMENT_INCLUDE_RELATIONS = {
  owner: { select: USER_PUBLIC_SELECT },
  game: { select: GAME_EXTRA_LIGHT_SELECT },
  participants: {
    include: {
      user: { select: USER_PUBLIC_SELECT },
    },
  },
  _count: { select: { participants: true } },
} as const satisfies AnnouncementInclude;

export type PrismaPublicUserPayload = UserGetPayload<{
  select: typeof USER_PUBLIC_SELECT;
}>;

export type PrismaGameExtraLight = GameGetPayload<{
  select: typeof GAME_EXTRA_LIGHT_SELECT;
}>;

export type PrismaAnnouncementWithRelations = AnnouncementGetPayload<{
  include: typeof ANNOUNCEMENT_INCLUDE_RELATIONS;
}>;

const DISCORD_CHANNEL_INCLUDE = {
  owner: {
    select: {
      discordId: true,
    },
  },
  game: {
    select: {
      id: true,
      name: true,
    },
  },
  participants: {
    include: {
      user: {
        select: {
          discordId: true,
        },
      },
    },
  },
} as const satisfies AnnouncementInclude;

@Injectable()
export class PrismaAnnouncementQueryRepository implements IAnnouncementQueryHandler {
  constructor(private readonly prisma: PrismaClient) {}

  async findAnnouncementWithDetails(
    id: string,
    currentUserId?: string
  ): Promise<AnnouncementWithRelationsDto | null> {
    const data = await this.prisma.announcement.findUnique({
      where: { id },
      include: ANNOUNCEMENT_INCLUDE_RELATIONS,
    });

    if (!data) return null;

    return this.mapToAnnouncementWithRelations(data, currentUserId);
  }

  async findUserPostedAnnouncements(
    userId: string,
    filters: AnnouncementFiltersDto = {}
  ): Promise<PaginationResponseDto<AnnouncementLightDto>> {
    return this.findAnnouncementsByCondition(filters, { userId });
  }

  async findUserJoinedAnnouncements(
    userId: string,
    filters: AnnouncementFiltersDto = {}
  ): Promise<PaginationResponseDto<AnnouncementLightDto>> {
    return this.findAnnouncementsByCondition(
      filters,
      { participants: { some: { userId } } },
      { sortBy: 'sessionDate', sortDirection: 'asc' }
    );
  }

  async findGameAnnouncements(
    gameId: string,
    filters: AnnouncementFiltersDto
  ): Promise<PaginationResponseDto<AnnouncementLightDto>> {
    return this.findAnnouncementsByCondition(filters, { gameId });
  }

    async findAnnouncementForDiscordChannel(id: string): Promise<DiscordChannelQueryModel | null> {
    const data = await this.prisma.announcement.findUnique({
      where: { id },
      include: DISCORD_CHANNEL_INCLUDE,
    });

    if (!data) return null;

    return {
      announcement: {
        id: data.id,
        title: data.title,
        sessionDate: data.sessionDate,
        discordChannelId: data.discordChannelId,
      },
      owner: {
        discordId: data.owner.discordId,
      },
      participants: data.participants.map(p => ({
        discordId: p.user.discordId,
      })),
      game: data.game
        ? {
            id: data.game.id,
            name: data.game.name,
          }
        : undefined,
    };
  }

  async countJoinableAnnouncements(gameId: string): Promise<number> {
    return this.prisma.announcement.count({
      where: {
        gameId,
        status: AnnouncementStatus.OPEN,
        sessionDate: {
          gt: Math.floor(Date.now() / 1000),
        },
      },
    });
  }

  private async findAnnouncementsByCondition(
    baseFilters: AnnouncementFiltersDto,
    additionalWhere: AnnouncementWhereInput,
    defaultSort?: {
      sortBy?: keyof AnnouncementOrderByWithRelationInput;
      sortDirection?: 'asc' | 'desc';
    }
  ): Promise<PaginationResponseDto<AnnouncementLightDto>> {
    const now = Math.floor(Date.now() / 1000);
    const {
      limit = 20,
      offset = 0,
      sortBy = defaultSort?.sortBy || 'createdAt',
      sortDirection = defaultSort?.sortDirection || 'desc',
    } = baseFilters;

    const where: AnnouncementWhereInput = {
      ...this.buildWhere(baseFilters),
      ...additionalWhere,
      tags: {
        hasEvery: baseFilters.tags?.map(tag => tag as string) || [],
      },
      sessionDate: {
        gte: now, // Exclure les annonces terminées
      },
      status: {
        not: AnnouncementStatus.CANCELLED,
      },
    };

    const [total, data] = await Promise.all([
      this.prisma.announcement.count({ where }),
      this.prisma.announcement.findMany({
        where,
        include: ANNOUNCEMENT_INCLUDE_RELATIONS,
        orderBy: { [sortBy]: sortDirection },
        skip: offset,
        take: limit,
      }),
    ]);
    return Utils.buildPaginationResponseDto(data, total, offset, limit, item =>
      this.mapToAnnouncementLight(item)
    );
  }

  private buildWhere(
    filters: Omit<IAnnouncementFilters, 'limit' | 'offset' | 'sortBy' | 'sortDirection'>
  ): AnnouncementWhereInput {
    const where: AnnouncementWhereInput = {};

    if (filters.tags?.length) {
      where.tags = { hasSome: filters.tags.map(tag => tag as string) };
    }

    if (filters.statuses?.length) {
      where.status = { in: filters.statuses };
    }

    if (filters.search?.trim()) {
      const searchTerm = filters.search.trim();
      where.OR = [
        { title: { contains: searchTerm, mode: 'insensitive' } },
        { description: { contains: searchTerm, mode: 'insensitive' } },
      ];
    }

    return where;
  }

  private mapToAnnouncementWithRelations(
    data: PrismaAnnouncementWithRelations,
    callerId?: string
  ): AnnouncementWithRelationsDto {
    const announcement = this.createAnnouncementEntity(data);

    return {
      announcement: AnnouncementDto.fromEntity(announcement, callerId),
      owner: PublicUserDto.fromPrisma(data.owner),
      game: GameExtraLightDto.fromPrisma(data.game),
      participants: data.participants.map(p => PublicUserDto.fromPrisma(p.user)),
    };
  }

  private mapToAnnouncementLight(data: PrismaAnnouncementWithRelations): AnnouncementLightDto {
    const announcement = this.createAnnouncementEntity(data);
    return {
      id: announcement.id,
      title: announcement.title,
      owner: PublicUserDto.fromPrisma(data.owner),
      nbWantedPlayers: announcement.nbWantedPlayers,
      sessionDate: announcement.sessionDate,
      status: announcement.status,
      tags: announcement.tags,
      nbParticipants: announcement.participantIds.length,
      gameName: data.game.name,
    };
  }

  private createAnnouncementEntity(data: PrismaAnnouncementWithRelations): Announcement {
    const announcement = new Announcement(
      data.id,
      data.title,
      data.description,
      data.nbWantedPlayers,
      data.sessionDate,
      data.status as AnnouncementStatus,
      data.tags as AnnouncementTag[],
      data.createdAt,
      data.updatedAt,
      data.userId,
      data.gameId,
      data.participants.map(p => p.user.id),
      data.estimatedDuration
    );
    announcement.ensureCorrectStatus();
    return announcement;
  }
}
