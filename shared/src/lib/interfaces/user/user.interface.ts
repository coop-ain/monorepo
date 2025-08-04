import { PublicUser } from './public-user.interface';

export interface IUser extends PublicUser {
  id: string;
  discordId: string;
  username: string;
  globalName?: string;
  discriminator?: string;
  email: string;
}
