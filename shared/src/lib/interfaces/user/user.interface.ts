import { IPublicUser } from './public-user.interface';

export interface IUser extends IPublicUser {
  id: string;
  discordId: string;
  username: string;
  globalName?: string;
  discriminator?: string;
  email: string;
}
