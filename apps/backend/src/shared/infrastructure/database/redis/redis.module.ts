import { Module } from '@nestjs/common';
import { RedisConfigurationService } from './redis.configuration.service';
import { GameCache, REDIS_GAME_CACHE } from './repositories/game.cache';
import { AuthCache, REDIS_AUTH_CACHE } from './repositories/auth.cache';

@Module({
  imports: [],
  providers: [
    RedisConfigurationService,
    {
      provide: REDIS_GAME_CACHE,
      useClass: GameCache,
    },
    {
      provide: REDIS_AUTH_CACHE,
      useClass: AuthCache,
    },
  ],
  exports: [RedisConfigurationService, REDIS_GAME_CACHE, REDIS_AUTH_CACHE],
})
export class RedisModule {}
