import { IPublicUser } from '../user/public-user.interface';
import { AnnouncementStatus } from '../../enums/AnnouncementStatus.enum';
import { AnnouncementTag } from '../../enums/AnnouncementTag.enum';

export interface IAnnouncementLight {
  owner: IPublicUser;
  id: string;
  title: string;
  nbWantedPlayers: number;
  sessionDate: number;
  status: AnnouncementStatus;
  tags: AnnouncementTag[];
  nbParticipants: number;
  gameName: string;
}
