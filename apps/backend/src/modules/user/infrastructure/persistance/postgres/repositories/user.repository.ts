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
}
