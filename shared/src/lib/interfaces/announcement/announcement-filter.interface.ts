import { AnnouncementTag } from '../../enums/AnnouncementTag.enum';
import { AnnouncementStatus } from '../../enums/AnnouncementStatus.enum';

export interface IAnnouncementFilters {
  limit?: number;
  offset?: number;
  tags?: AnnouncementTag[];
  statuses?: AnnouncementStatus[];
  search?: string;
  sortBy?: 'createdAt' | 'sessionDate' | 'nbWantedPlayers';
  sortDirection?: 'asc' | 'desc';
}
