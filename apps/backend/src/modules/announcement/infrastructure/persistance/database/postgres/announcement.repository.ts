import { Injectable } from '@nestjs/common';
import { IAnnouncementRepository } from '../../../../domain/ports/announcement.repository.interface';
import { PrismaClient } from '../../../../../../shared/infrastructure/database/postgresql/prisma/generated/prisma/client';
import { Announcement } from '../../../../domain/entities/announcement.entity';
import { ICreateAnnouncementData, IUpdateAnnouncementData } from '@shared/src';
import { AnnouncementStatus } from '@shared/src/lib/enums/AnnouncementStatus.enum';

const INCLUDE_PARTICIPANTS_IDS = {
  participants: {
    select: {
      userId: true,
    },
  },
} as const;

@Injectable()
export class PrismaAnnouncementRepository implements IAnnouncementRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<Announcement | null> {
    const announcement = await this.prisma.announcement.findUnique({
      where: { id },
      include: INCLUDE_PARTICIPANTS_IDS,
    });

    return announcement ? Announcement.fromDbModel(announcement) : null;
  }

  async exists(id: string): Promise<boolean> {
    const count = await this.prisma.announcement.count({
      where: { id },
    });
    return count > 0;
  }

  async create(data: ICreateAnnouncementData, userId: string): Promise<Announcement> {
    const createdAnnouncement = await this.prisma.announcement.create({
      data: {
        title: data.title,
        description: data.description,
        nbWantedPlayers: data.nbWantedPlayers,
        sessionDate: data.sessionDate,
        tags: data.tags,
        userId: userId,
        status: data.status,
        gameId: data.gameId,
        estimatedDuration: data.estimatedDuration,
      },
    });

    return Announcement.fromDbModel(createdAnnouncement);
  }

  async update(id: string, data: IUpdateAnnouncementData): Promise<Announcement> {
    const updateData = Object.fromEntries(
      Object.entries(data).filter(([, value]) => value !== undefined)
    ) as IUpdateAnnouncementData;

    const updatedAnnouncement = await this.prisma.announcement.update({
      where: { id },
      data: {
        ...updateData,
        updatedAt: Date.now() / 1000,
      },
      include: INCLUDE_PARTICIPANTS_IDS,
    });

    return Announcement.fromDbModel(updatedAnnouncement);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.$transaction(async tx => {
      await tx.announcementParticipant.deleteMany({
        where: { announcementId: id },
      });

      await tx.announcement.delete({
        where: { id },
      });
    });
  }

  async hasActiveAnnouncementForGame(userId: string, gameId: string): Promise<boolean> {
    const count = await this.prisma.announcement.count({
      where: {
        userId: userId,
        gameId: gameId,
        status: {
          in: [AnnouncementStatus.OPEN, AnnouncementStatus.FULL],
        },
        sessionDate: {
          gt: Math.floor(Date.now() / 1000),
        },
      },
    });

    return count > 0;
  }

  async addParticipant(userId: string, announcementId: string): Promise<void> {
    await this.prisma.announcementParticipant.create({
      data: { userId, announcementId },
    });
  }

  async removeParticipant(userId: string, announcementId: string): Promise<void> {
    await this.prisma.announcementParticipant.delete({
      where: {
        userId_announcementId: { userId, announcementId },
      },
    });
  }

  async updateDiscordChannelId(id: string, channelId: string | null): Promise<void> {
    await this.prisma.announcement.update({
      where: { id },
      data: {
        discordChannelId: channelId,
      },
    });
  }
}
