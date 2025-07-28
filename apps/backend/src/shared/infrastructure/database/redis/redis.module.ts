import { Module } from '@nestjs/common';
import { RedisConfigurationService } from './redis.configuration.service';
import { AuthCache, REDIS_AUTH_CACHE } from './repositories/auth.cache';

@Module({
  imports: [],
  providers: [
    RedisConfigurationService,
    {
      provide: REDIS_AUTH_CACHE,
      useClass: AuthCache,
    },
  ],
  exports: [RedisConfigurationService, REDIS_AUTH_CACHE],
})
export class RedisModule {}
