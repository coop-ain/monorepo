export class Game {
  constructor(
    public readonly id: string,
    public readonly igdbId: number,
    public readonly name: string,
    public readonly slug: string,
    public readonly coverUrl: string,
    public readonly storyline?: string,
    public readonly summary?: string,
    public readonly firstReleaseDate?: number, //timestamp
    public readonly hypes?: number,
    public readonly totalRating?: number,
    public readonly totalRatingCount?: number,
    public readonly alternativeNames: string[] = [],
    public readonly genres: string[] = [],
    public readonly platforms: string[] = [],
    public readonly artworkUrls: string[] = [],
    public readonly createdAt?: number, //timestamp
    public readonly updatedAt?: number //timestamp
  ) {}
}
