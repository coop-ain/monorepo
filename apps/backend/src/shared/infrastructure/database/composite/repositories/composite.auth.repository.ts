import { Inject, Injectable } from '@nestjs/common';
import { AuthCache, REDIS_AUTH_CACHE } from '../../redis/repositories/auth.cache';
import { POSTGRES_AUTH_REPOSITORY } from '../../postgresql/repositories/auth.repository';
import { IAuthRepository } from '../../../../../modules/auth/domain/ports/auth.repository.interface';
import { CreateUserData, User } from '../../../../../modules/auth/domain/entities/user.entity';

@Injectable()
export class CompositeAuthRepository implements IAuthRepository {
  constructor(
    @Inject(REDIS_AUTH_CACHE) private readonly redis: AuthCache,
    @Inject(POSTGRES_AUTH_REPOSITORY) private readonly postgres: IAuthRepository
  ) {}

  findUserByDiscordId(discordId: string): Promise<User | null> {
    throw new Error('Method not implemented.');
  }

  findUserById(id: string): Promise<User | null> {
    throw new Error('Method not implemented.');
  }

  save(userData: CreateUserData): Promise<User> {
    throw new Error('Method not implemented.');
  }

  update(id: string, userData: CreateUserData): Promise<User> {
    throw new Error('Method not implemented.');
  }
}
