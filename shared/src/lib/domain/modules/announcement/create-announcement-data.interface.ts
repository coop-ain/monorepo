export interface ICreateAnnouncementData {
  title: string;
  description: string;
  nbWantedPlayers: number;
  sessionDate: number;
  tags: string[];
  gameId: string;
  status: string;
  estimatedDuration?: number;
}
