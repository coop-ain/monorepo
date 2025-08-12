export interface IGameLight {
  id: string;
  igdbId: number;
  name: string;
  coverUrl?: string;
  isInUserLibrary?: boolean;
  nbActiveAnnouncements?: number;
}
