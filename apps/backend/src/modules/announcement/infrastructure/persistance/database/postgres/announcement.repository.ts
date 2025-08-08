import { Injectable, Logger } from '@nestjs/common';
import {
  CreateAnnouncementData,
  IAnnouncementRepository,
  UpdateAnnouncementData,
} from '../../../../domain/ports/announcement.repository.interface';
import { PrismaClient } from '../../../../../../shared/infrastructure/database/postgresql/prisma/generated/prisma/client';
import { Announcement } from '../../../../domain/entities/announcement.entity';

const INCLUDE_PARTICIPANTS_IDS = {
  participants: {
    select: {
      userId: true,
    },
  },
} as const;

@Injectable()
export class PrismaAnnouncementRepository implements IAnnouncementRepository {
  private readonly logger = new Logger(PrismaAnnouncementRepository.name);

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

  async findParticipantIds(announcementId: string): Promise<string[]> {
    const participants = await this.prisma.announcementParticipant.findMany({
      where: { announcementId },
      select: { userId: true },
    });

    return participants.map(p => p.userId);
  }

  async getParticipantCount(announcementId: string): Promise<number> {
    return this.prisma.announcementParticipant.count({
      where: { announcementId },
    });
  }

  async isParticipant(userId: string, announcementId: string): Promise<boolean> {
    const participant = await this.prisma.announcementParticipant.findUnique({
      where: {
        userId_announcementId: { userId, announcementId },
      },
    });
    return !!participant;
  }

  async create(data: CreateAnnouncementData): Promise<Announcement> {
    const createdAnnouncement = await this.prisma.announcement.create({
      data: {
        title: data.title,
        description: data.description,
        nbWantedPlayers: data.nbWantedPlayers,
        sessionDate: data.sessionDate,
        status: data.status,
        tags: data.tags,
        userId: data.userId,
        gameId: data.gameId,
        estimatedDuration: data.estimatedDuration,
      },
    });

    return Announcement.fromDbModel(createdAnnouncement);
  }

  async update(id: string, data: UpdateAnnouncementData): Promise<Announcement> {
    const updateData = Object.fromEntries(
      Object.entries(data).filter(([, value]) => value !== undefined)
    ) as UpdateAnnouncementData;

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
}
