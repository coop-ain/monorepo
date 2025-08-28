import { AppNotification } from '../notification/types/notification';

export interface JoinAnnouncementNotification {
  recipientIds: string[];
  announcementId: string;
  type: string;
  notification: AppNotification;
}
