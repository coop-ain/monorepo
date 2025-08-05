export interface IGame {
  id: string;
  igdbId: number;
  name: string;
  coverUrl?: string;
  artworkUrls?: string[];
  score?: number;
  alternativeNames?: string[];
  isInUserLibrary?: boolean;
}
