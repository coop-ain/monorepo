import { ConfigService } from '@nestjs/config';

export interface RedisConfig {
  host?: string;
  port?: number;
  password?: string;
  tls?: boolean;
  url?: string;
}

export const getRedisConfig = (configService: ConfigService): RedisConfig => {
  return {
    host: configService.get<string>('REDIS_HOST', 'localhost'),
    port: configService.get<number>('REDIS_PORT', 6379),
    password: configService.get<string>('REDIS_PASSWORD', ''),
    tls: configService.get<string>('REDIS_TLS') === 'true',
    url: configService.get<string>('REDIS_URL'),
  };
};
