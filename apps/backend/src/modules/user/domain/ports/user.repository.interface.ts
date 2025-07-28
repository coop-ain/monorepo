import { User } from '../entities/user.entity';
import { DiscordUserDto } from '../../../auth/application/dtos/discord-user.dto';
import { UpdateUserDto } from '../../application/dto/update-user.dto';

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface IUserRepository {
  findById(id: string): Promise<User | null>;

  findByDiscordId(discordId: string): Promise<User | null>;

  findByEmail(email: string): Promise<User | null>;

  create(discordUser: DiscordUserDto): Promise<User>;

  update(id: string, user: UpdateUserDto): Promise<User>;

  delete(id: string): Promise<void>;
}
