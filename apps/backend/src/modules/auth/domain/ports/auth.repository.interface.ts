import { CreateUserData, User } from '../entities/user.entity';

export const AUTH_REPOSITORY = Symbol('AUTH_REPOSITORY');

export interface IAuthRepository {
  findUserByDiscordId(discordId: string): Promise<User | null>;

  findUserById(id: string): Promise<User | null>;

  save(userData: CreateUserData): Promise<User>;

  update(id: string, userData: CreateUserData): Promise<User>;
}
