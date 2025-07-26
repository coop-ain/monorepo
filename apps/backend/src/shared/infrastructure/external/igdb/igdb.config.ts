import { ConfigService } from '@nestjs/config';

export interface IGDBConfig {
  clientId: string;
  clientSecret: string;
  baseUrl: string;
  accessToken?: string;
  tokenExpiresAt?: Date;
  rateLimitPerSecond: number;
  rateLimitPerMonth: number;
  cacheTTL: number;
}

export const igdbConfig = (configService: ConfigService): IGDBConfig => ({
  clientId: configService.get<string>('IGDB_CLIENT_ID'),
  clientSecret: configService.get<string>('IGDB_CLIENT_SECRET'),
  baseUrl: configService.get<string>('IGDB_BASE_URL'),
  rateLimitPerSecond: configService.get<number>('IGDB_RATE_LIMIT_PER_SECOND'),
  rateLimitPerMonth: configService.get<number>('IGDB_RATE_LIMIT_PER_MONTH'),
  cacheTTL: configService.get<number>('REDIS_IGDB_TTL'),
});
