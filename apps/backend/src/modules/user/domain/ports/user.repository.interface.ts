import { User } from '../entities/user.entity';

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface IUserRepository {
  findById(id: string): Promise<User | null>;

  findByDiscordId(discordId: string): Promise<User | null>;

  findByEmail(email: string): Promise<User | null>;

  create(userData: User): Promise<User>;

  update(id: string, userData: User): Promise<User>;

  delete(id: string): Promise<void>;

  exportUserData(userId: string): Promise<object>;
}
