import { Injectable } from '@nestjs/common';
import { IUserRepository } from '../../../../domain/ports/user.repository.interface';
import { User } from '../../../../domain/entities/user.entity';
import { PrismaClient } from '../../../../../../shared/infrastructure/database/postgresql/prisma/generated/prisma/client';
import { UpdateUserDto } from '../../../../application/dto/update-user.dto';

export type CreateUserData = {
  discordId: string;
  username: string;
  globalName: string | null;
  discriminator: string | null;
  avatar: string | null;
  email: string | null;
  description: string;
  isStreamer: boolean;
};

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<User | null> {
    const userData = await this.prisma.user.findUnique({
      where: { id },
    });

    return userData ? User.fromDbModel(userData) : null;
  }

  async findByDiscordId(discordId: string): Promise<User | null> {
    const userData = await this.prisma.user.findUnique({
      where: { discordId },
    });

    return userData ? User.fromDbModel(userData) : null;
  }

  async create(user: User): Promise<User> {
    const userData: CreateUserData = {
      discordId: user.discordId,
      username: user.username,
      globalName: user.globalName,
      discriminator: user.discriminator,
      avatar: user.avatar,
      email: user.email,
      description: user.description,
      isStreamer: user.isStreamer,
    };
    const savedUser = await this.prisma.user.create({
      data: userData,
    });

    return User.fromDbModel(savedUser);
  }

  async update(id: string, userData: UpdateUserDto): Promise<User> {
    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: userData,
    });

    return User.fromDbModel(updatedUser);
  }

  async findByEmail(email: string): Promise<User | null> {
    const userData = await this.prisma.user.findUnique({
      where: { email },
    });
    return userData ? User.fromDbModel(userData) : null;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({
      where: { id },
    });
  }

  async exportUserData(userId: string): Promise<object> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        library: {
          include: {
            game: true,
          },
        },
        postedAnnouncements: {
          include: {
            game: true,
            _count: {
              select: {
                participants: true,
              },
            },
          },
        },
        participatedAnnouncements: {
          include: {
            announcement: {
              include: {
                game: true,
              },
            },
          },
        },
        notificationSubscription: true,
      },
    });

    if (!user) {
      return {};
    }

    return {
      exportDate: new Date().toISOString(),
      user: {
        id: user.id,
        username: user.username,
        globalName: user.globalName,
        email: user.email,
        discordId: user.discordId,
        avatar: user.avatar,
        description: user.description,
        isStreamer: user.isStreamer,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      library: user.library.map(lib => ({
        addedAt: lib.addedAt,
        game: {
          id: lib.game.id,
          name: lib.game.name,
          igdbId: lib.game.igdbId,
        },
      })),
      announcementsCreated: user.postedAnnouncements.map(announcement => ({
        id: announcement.id,
        title: announcement.title,
        description: announcement.description,
        sessionDate: announcement.sessionDate,
        estimatedDuration: announcement.estimatedDuration,
        nbWantedPlayers: announcement.nbWantedPlayers,
        nbParticipants: announcement._count.participants,
        status: announcement.status,
        createdAt: announcement.createdAt,
        updatedAt: announcement.updatedAt,
        game: {
          id: announcement.game.id,
          name: announcement.game.name,
        },
      })),
      participations: user.participatedAnnouncements.map(participation => ({
        joinedAt: participation.joinedAt,
        announcement: {
          id: participation.announcement.id,
          title: participation.announcement.title,
          sessionDate: participation.announcement.sessionDate,
          status: participation.announcement.status,
          game: {
            id: participation.announcement.game.id,
            name: participation.announcement.game.name,
          },
        },
      })),
      notificationSubscriptions: user.notificationSubscription.map(subscription => ({
        id: subscription.id,
        endpoint: subscription.endpoint.slice(0, 50) + '...', // Tronqué pour sécurité
        createdAt: subscription.createdAt.toISOString(),
        updatedAt: subscription.updatedAt.toISOString(),
      })),
    };
  }
}
