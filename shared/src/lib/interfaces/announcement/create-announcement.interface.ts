import { ICreateAnnouncementData } from '../../domain/modules/announcement/create-announcement-data.interface';

export type CreateAnnouncement = Omit<ICreateAnnouncementData, 'status'>;
