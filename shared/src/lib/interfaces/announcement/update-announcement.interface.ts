import { AnnouncementTag } from '../../enums/AnnouncementTag.enum';
import { AnnouncementStatus } from '../../enums/AnnouncementStatus.enum';

export type IUpdateAnnouncement = {
  title?: string;
  description?: string;
  nbWantedPlayers?: number;
  sessionDate?: number;
  status?: AnnouncementStatus;
  tags?: AnnouncementTag[];
  estimatedDuration?: number;
};
