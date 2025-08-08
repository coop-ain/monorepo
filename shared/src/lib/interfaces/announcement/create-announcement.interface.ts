import { AnnouncementTag } from '../../enums/AnnouncementTag.enum';

export type ICreateAnnouncement = {
  title: string;
  description: string;
  nbWantedPlayers: number;
  sessionDate: number;
  tags: AnnouncementTag[];
  userId: string;
  gameId: string;
  estimatedDuration?: number;
};
