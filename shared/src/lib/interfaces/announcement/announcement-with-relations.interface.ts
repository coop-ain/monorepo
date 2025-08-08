import { IAnnouncement } from './announcement.interface';
import { IPublicUser } from '../user/public-user.interface';
import { IGameExtraLight } from '../game/game-extra-light.interface';

export interface IAnnouncementWithRelations {
  announcement: IAnnouncement;
  owner: IPublicUser;
  game: IGameExtraLight;
  participants: IPublicUser[];
  participantCount: number;
}
