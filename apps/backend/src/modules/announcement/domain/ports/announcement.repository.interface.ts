import { Announcement } from '../entities/announcement.entity';
import { ICreateAnnouncementData } from '@shared/src/lib/domain/modules/announcement/create-announcement-data.interface';
import { IUpdateAnnouncementData } from '@shared/src/lib/domain/modules/announcement/update-announcement-data.interface';

export const ANNOUNCEMENT_REPOSITORY = Symbol('ANNOUNCEMENT_REPOSITORY');

export abstract class IAnnouncementRepository {
  abstract findById(id: string): Promise<Announcement | null>;
  abstract exists(id: string): Promise<boolean>;

  abstract create(data: ICreateAnnouncementData, userId: string): Promise<Announcement>;
  abstract update(id: string, data: IUpdateAnnouncementData): Promise<Announcement>;
  abstract delete(id: string): Promise<void>;

  abstract addParticipant(userId: string, announcementId: string): Promise<void>;
  abstract removeParticipant(userId: string, announcementId: string): Promise<void>;

  abstract hasActiveAnnouncementForGame(userId: string, gameId: string): Promise<boolean>;

  abstract updateDiscordChannelId(id: string, channelId: string | null): Promise<void>;
}
