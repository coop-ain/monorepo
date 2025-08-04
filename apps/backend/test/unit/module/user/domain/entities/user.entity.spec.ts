import { User } from '../../../../../../src/modules/user/domain/entities/user.entity';
import { UserModel } from '../../../../../../src/shared/infrastructure/database/postgresql/prisma/generated/prisma/models/User';

describe('User entity', () => {
  const now = Date.now();
  const userProps = {
    id: 'user-id',
    discordId: 'discord123',
    username: 'user',
    globalName: 'Global Name',
    discriminator: '1234',
    avatar: 'avatarhash',
    email: 'user@example.com',
    description: 'A user',
    isStreamer: true,
    createdAt: now,
    updatedAt: now,
  };

  it('should construct a user entity and expose correct getters', () => {
    const user = new User(
      userProps.id,
      userProps.discordId,
      userProps.username,
      userProps.globalName,
      userProps.discriminator,
      userProps.avatar,
      userProps.email,
      userProps.description,
      userProps.isStreamer,
      userProps.createdAt,
      userProps.updatedAt
    );

    expect(user.id).toBe(userProps.id);
    expect(user.avatarUrl).toBe(
      `https://cdn.discordapp.com/avatars/${userProps.discordId}/${userProps.avatar}.png`
    );
    expect(user.displayName).toBe(userProps.globalName);
  });

  it('should fallback to username if globalName is null', () => {
    const user = new User(
      userProps.id,
      userProps.discordId,
      userProps.username,
      null,
      userProps.discriminator,
      userProps.avatar,
      userProps.email,
      userProps.description,
      userProps.isStreamer,
      userProps.createdAt,
      userProps.updatedAt
    );

    expect(user.displayName).toBe(userProps.username);
  });

  it('should return null for avatarUrl if avatar is null', () => {
    const user = new User(
      userProps.id,
      userProps.discordId,
      userProps.username,
      userProps.globalName,
      userProps.discriminator,
      null,
      userProps.email,
      userProps.description,
      userProps.isStreamer,
      userProps.createdAt,
      userProps.updatedAt
    );

    expect(user.avatarUrl).toBeNull();
  });

  it('should create a user from discord auth data', () => {
    const data = {
      discordId: 'discord-321',
      username: 'newuser',
      globalName: 'Global',
      discriminator: '9999',
      avatar: 'hash123',
      email: 'new@example.com',
    };

    const user = User.createFromDiscordAuth(data);

    expect(user.id).toBeDefined();
    expect(user.discordId).toBe(data.discordId);
    expect(user.username).toBe(data.username);
    expect(user.globalName).toBe(data.globalName);
    expect(user.discriminator).toBe(data.discriminator);
    expect(user.avatar).toBe(data.avatar);
    expect(user.email).toBe(data.email);
    expect(user.description).toBe('');
    expect(user.isStreamer).toBe(false);
    expect(typeof user.createdAt).toBe('number');
    expect(typeof user.updatedAt).toBe('number');
  });

  it('should create a user from DB model', () => {
    const dbUser: UserModel = {
      id: 'db-id',
      discordId: 'db-discord',
      username: 'dbuser',
      globalName: null,
      discriminator: null,
      avatar: null,
      email: null,
      description: 'from DB',
      isStreamer: false,
      createdAt: now,
      updatedAt: now,
    };

    const user = User.fromDbModel(dbUser);

    expect(user.id).toBe(dbUser.id);
    expect(user.discordId).toBe(dbUser.discordId);
    expect(user.username).toBe(dbUser.username);
    expect(user.globalName).toBeNull();
    expect(user.avatarUrl).toBeNull();
    expect(user.displayName).toBe(dbUser.username);
    expect(user.description).toBe('from DB');
    expect(user.isStreamer).toBe(false);
  });
});
