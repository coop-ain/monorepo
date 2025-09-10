export class DiscordChannelQueryModel {
  announcement: {
    id: string;
    title: string;
    sessionDate: number;
    discordChannelId?: string;
  };
  owner: {
    discordId: string;
  };
  participants: Array<{
    discordId: string;
  }>;
  game?: {
    id: string;
    name: string;
  };
}
