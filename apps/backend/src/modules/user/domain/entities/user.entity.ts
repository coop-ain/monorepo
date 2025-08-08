import { UserModel } from '../../../../shared/infrastructure/database/postgresql/prisma/generated/prisma/models/User';
import { UserDisplayHelper } from '../helpers/user-display.helper';

export class User {
  constructor(
    public readonly id: string,
    public readonly discordId: string,
    public readonly username: string,
    public readonly globalName: string | null,
    public readonly discriminator: string | null,
    public readonly avatar: string | null,
    public readonly email: string | null,
    public readonly description: string,
    public readonly isStreamer: boolean,
    public readonly createdAt: number,
    public readonly updatedAt: number
  ) {}

  get avatarUrl(): string | null {
    return UserDisplayHelper.avatarUrl(this.discordId, this.avatar);
  }

  get displayName(): string {
    return UserDisplayHelper.displayName(this.globalName, this.username);
  }

  static createFromDiscordAuth(data: {
    discordId: string;
    username: string;
    globalName?: string | null;
    discriminator?: string | null;
    avatar?: string | null;
    email?: string | null;
  }): User {
    return new User(
      'fake-id',
      data.discordId,
      data.username,
      data.globalName ?? null,
      data.discriminator ?? null,
      data.avatar ?? null,
      data.email ?? null,
      '',
      false,
      Date.now(),
      Date.now()
    );
  }

  static fromDbModel(dbUser: UserModel): User {
    return new User(
      dbUser.id,
      dbUser.discordId,
      dbUser.username,
      dbUser.globalName,
      dbUser.discriminator,
      dbUser.avatar,
      dbUser.email,
      dbUser.description,
      dbUser.isStreamer,
      dbUser.createdAt,
      dbUser.updatedAt
    );
  }
}
