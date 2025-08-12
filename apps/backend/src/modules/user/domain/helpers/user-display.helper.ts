export class UserDisplayHelper {
  static avatarUrl(discordId: string, avatar: string | null | undefined): string | null {
    return avatar ? `https://cdn.discordapp.com/avatars/${discordId}/${avatar}.png` : null;
  }

  static displayName(globalName: string | null | undefined, username: string): string {
    return globalName || username;
  }
}
