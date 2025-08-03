import { IGameLight } from './game-light.interface';

export interface IGame extends IGameLight {
  id: string;
  slug: string;
  storyline?: string;
  summary?: string;
  firstReleaseDate?: number;
  hypes?: number;
  score?: number;
  alternativeNames: string[];
  genres: string[];
  platforms: string[];
  artworkUrls: string[];
}
