import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GameDto {
  @ApiProperty({
    description: 'Game ID',
    example: 'cm1abc123def456',
  })
  id: string;

  @ApiProperty({
    description: 'IGDB ID',
    example: 1942,
  })
  igdbId: number;

  @ApiProperty({
    description: 'Game name',
    example: 'The Witcher 3: Wild Hunt',
  })
  name: string;

  @ApiProperty({
    description: 'Game slug',
    example: 'the-witcher-3-wild-hunt',
  })
  slug: string;

  @ApiProperty({
    description: 'Cover image URL',
    example: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co1r6x.jpg',
  })
  coverUrl: string;

  @ApiPropertyOptional({
    description: 'Game storyline',
    example: 'Geralt of Rivia is a witcher...',
  })
  storyline?: string;

  @ApiPropertyOptional({
    description: 'Game summary',
    example: 'The Witcher 3: Wild Hunt is a story-driven...',
  })
  summary?: string;

  @ApiPropertyOptional({
    description: 'First release date',
    example: '2015-05-19T00:00:00.000Z',
  })
  firstReleaseDate?: string;

  @ApiPropertyOptional({
    description: 'Number of hypes',
    example: 250,
  })
  hypes?: number;

  @ApiPropertyOptional({
    description: 'Total rating score',
    example: 92,
  })
  totalRating?: number;

  @ApiPropertyOptional({
    description: 'Number of total ratings',
    example: 1250,
  })
  totalRatingCount?: number;

  @ApiProperty({
    description: 'Alternative names',
    example: ['Witcher 3', 'TW3'],
    type: [String],
  })
  alternativeNames: string[];

  @ApiProperty({
    description: 'Game genres',
    example: ['role-playing-rpg', 'adventure'],
    type: [String],
  })
  genres: string[];

  @ApiProperty({
    description: 'Available platforms',
    example: ['pc', 'playstation-4', 'xbox-one'],
    type: [String],
  })
  platforms: string[];

  @ApiProperty({
    description: 'Artwork image URLs',
    example: [
      'https://images.igdb.com/igdb/image/upload/t_1080p/ar1abc.jpg',
      'https://images.igdb.com/igdb/image/upload/t_1080p/ar2def.jpg',
    ],
    type: [String],
  })
  artworkUrls: string[];

  @ApiPropertyOptional({
    description: 'True if user bookmarked this game',
    example: true,
  })
  isBookmarked?: boolean;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2024-01-15T10:30:00.000Z',
  })
  createdAt: string;

  @ApiProperty({
    description: 'Update timestamp',
    example: '2024-01-15T10:30:00.000Z',
  })
  updatedAt: string;
}
