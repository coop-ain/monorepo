import { AnnouncementStatus } from '../../enums/AnnouncementStatus.enum';
import { AnnouncementTag } from '../../enums/AnnouncementTag.enum';

export interface IAnnouncement {
  id: string;
  title: string;
  description: string;
  nbWantedPlayers: number;
  sessionDate: number;
  status: AnnouncementStatus;
  tags: AnnouncementTag[];
  createdAt: number;
  nbParticipants: number;
  canJoin: boolean;
  canLeave: boolean;
  canEdit: boolean;
  canCancel: boolean;
  isStartingSoon: boolean;
  estimatedDuration?: number;
}
