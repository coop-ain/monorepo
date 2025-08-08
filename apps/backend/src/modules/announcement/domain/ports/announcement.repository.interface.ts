import { Announcement } from '../entities/announcement.entity';

export const ANNOUNCEMENT_REPOSITORY = Symbol('ANNOUNCEMENT_REPOSITORY');

export abstract class IAnnouncementRepository {
  abstract findById(id: string): Promise<Announcement | null>;
  abstract exists(id: string): Promise<boolean>;
  abstract findParticipantIds(announcementId: string): Promise<string[]>;
  abstract getParticipantCount(announcementId: string): Promise<number>;
  abstract isParticipant(userId: string, announcementId: string): Promise<boolean>;

  abstract create(data: CreateAnnouncementData): Promise<Announcement>;
  abstract update(id: string, data: UpdateAnnouncementData): Promise<Announcement>;
  abstract delete(id: string): Promise<void>;

  abstract addParticipant(userId: string, announcementId: string): Promise<void>;
  abstract removeParticipant(userId: string, announcementId: string): Promise<void>;
}

export interface CreateAnnouncementData {
  title: string;
  description: string;
  nbWantedPlayers: number;
  sessionDate: number;
  tags: string[];
  userId: string;
  gameId: string;
  estimatedDuration?: number;
  status: string;
}

export interface UpdateAnnouncementData {
  title?: string;
  description?: string;
  nbWantedPlayers?: number;
  sessionDate?: number;
  status?: string;
  tags?: string[];
  estimatedDuration?: number;
}
