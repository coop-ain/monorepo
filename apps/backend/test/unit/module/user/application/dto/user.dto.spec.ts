import { User } from '../../../../../../src/modules/user/domain/entities/user.entity';
import { UserDto } from '../../../../../../src/modules/user/application/dto/user.dto';

describe('UserDto', () => {
  const baseProps = {
    id: 'id123',
    discordId: 'discord123',
    username: 'testuser',
    discriminator: '5678',
    avatar: 'avatarHash',
    email: 'user@example.com',
    description: 'A cool user',
    isStreamer: true,
    createdAt: 1234567890,
    updatedAt: 1234567899,
  };

  it('should map all fields correctly', () => {
    const user = new User(
      baseProps.id,
      baseProps.discordId,
      baseProps.username,
      'Global Name',
      baseProps.discriminator,
      baseProps.avatar,
      baseProps.email,
      baseProps.description,
      baseProps.isStreamer,
      baseProps.createdAt,
      baseProps.updatedAt
    );

    const dto = UserDto.fromEntity(user);

    expect(dto).toEqual({
      id: baseProps.id,
      discordId: baseProps.discordId,
      username: baseProps.username,
      globalName: 'Global Name',
      discriminator: baseProps.discriminator,
      avatarUrl: `https://cdn.discordapp.com/avatars/${baseProps.discordId}/${baseProps.avatar}.png`,
      displayName: 'Global Name',
      email: baseProps.email,
      description: baseProps.description,
      isStreamer: baseProps.isStreamer,
    });
  });

  it('should fallback to username if globalName is null', () => {
    const user = new User(
      baseProps.id,
      baseProps.discordId,
      baseProps.username,
      null,
      baseProps.discriminator,
      baseProps.avatar,
      baseProps.email,
      baseProps.description,
      baseProps.isStreamer,
      baseProps.createdAt,
      baseProps.updatedAt
    );

    const dto = UserDto.fromEntity(user);

    expect(dto.displayName).toBe(baseProps.username);
  });

  it('should return null avatarUrl if avatar is null', () => {
    const user = new User(
      baseProps.id,
      baseProps.discordId,
      baseProps.username,
      'Global Name',
      baseProps.discriminator,
      null,
      baseProps.email,
      baseProps.description,
      baseProps.isStreamer,
      baseProps.createdAt,
      baseProps.updatedAt
    );

    const dto = UserDto.fromEntity(user);

    expect(dto.avatarUrl).toBeNull();
  });

  it('should handle null optional fields (email, discriminator)', () => {
    const user = new User(
      baseProps.id,
      baseProps.discordId,
      baseProps.username,
      'Global Name',
      null,
      baseProps.avatar,
      null,
      baseProps.description,
      baseProps.isStreamer,
      baseProps.createdAt,
      baseProps.updatedAt
    );

    const dto = UserDto.fromEntity(user);

    expect(dto.discriminator).toBeNull();
    expect(dto.email).toBeNull();
  });

  it('should handle empty description and isStreamer false', () => {
    const user = new User(
      baseProps.id,
      baseProps.discordId,
      baseProps.username,
      'Global Name',
      baseProps.discriminator,
      baseProps.avatar,
      baseProps.email,
      '',
      false,
      baseProps.createdAt,
      baseProps.updatedAt
    );

    const dto = UserDto.fromEntity(user);

    expect(dto.description).toBe('');
    expect(dto.isStreamer).toBe(false);
  });
});
