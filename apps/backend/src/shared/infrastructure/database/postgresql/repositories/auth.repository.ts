import { Injectable } from '@nestjs/common';
import { PrismaClient } from '../prisma/generated/prisma/client';
import { IAuthRepository } from '../../../../../modules/auth/domain/ports/auth.repository.interface';
import { CreateUserData, User } from '../../../../../modules/auth/domain/entities/user.entity';
import { UpdateUserDto } from '../../../../../modules/auth/application/dtos/update-user.dto';

export const POSTGRES_AUTH_REPOSITORY = Symbol('POSTGRES_AUTH_REPOSITORY');

@Injectable()
export class PrismaAuthRepository implements IAuthRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findUserByDiscordId(discordId: string): Promise<User | null> {
    const userData = await this.prisma.user.findUnique({
      where: { discordId },
    });

    return userData ? User.fromDbModel(userData) : null;
  }

  async findUserById(id: string): Promise<User | null> {
    const userData = await this.prisma.user.findUnique({
      where: { id },
    });

    return userData ? User.fromDbModel(userData) : null;
  }

  async save(userData: CreateUserData): Promise<User> {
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
}
