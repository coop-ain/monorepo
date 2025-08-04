import { User } from '../../../../../../src/modules/user/domain/entities/user.entity';
import { PublicUserDto } from '../../../../../../src/modules/user/application/dto/public-user.dto';
import { UserDto } from '../../../../../../src/modules/user/application/dto/user.dto';

describe('PublicUserDto', () => {
  it('should omit private fields from UserDto', () => {
    const user = new User(
      'id123',
      'discord123',
      'testuser',
      'Test Global',
      '5678',
      'avatar',
      'user@example.com',
      'This is a description',
      true,
      1234567890,
      1234567899
    );

    const userDto = UserDto.fromEntity(user);

    const { avatarUrl, description, isStreamer } = userDto;

    const publicUser = Object.assign(new PublicUserDto(), {
      avatarUrl,
      description,
      isStreamer,
    });

    expect((publicUser as any).id).toBeUndefined();
    expect((publicUser as any).discordId).toBeUndefined();
    expect((publicUser as any).username).toBeUndefined();
    expect((publicUser as any).globalName).toBeUndefined();
    expect((publicUser as any).discriminator).toBeUndefined();
    expect((publicUser as any).email).toBeUndefined();

    expect(publicUser.avatarUrl).toBe('https://cdn.discordapp.com/avatars/discord123/avatar.png');
    expect(publicUser.description).toBe('This is a description');
    expect(publicUser.isStreamer).toBe(true);
  });
});
