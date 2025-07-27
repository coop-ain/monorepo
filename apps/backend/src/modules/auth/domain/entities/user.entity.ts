import { UserModel } from '../../../../shared/infrastructure/database/postgresql/prisma/generated/prisma/models/User';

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
    return this.avatar
      ? `https://cdn.discordapp.com/avatars/${this.discordId}/${this.avatar}.png`
      : null;
  }

  get displayName(): string {
    return this.globalName || this.username;
  }

  static create(
    discordId: string,
    username: string,
    globalName: string | null,
    discriminator: string | null,
    avatar: string | null,
    email: string | null
  ): CreateUserData {
    return {
      discordId,
      username,
      globalName,
      discriminator,
      avatar,
      email,
      description: '', // Valeur par défaut côté app
      isStreamer: false, // Valeur par défaut côté app
    };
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
