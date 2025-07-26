import { Module } from '@nestjs/common';
import { RedisConfigurationService } from './redis.configuration.service';
import { REDIS_TEST_REPOSITORY, RedisTestRepository } from './repositories/test.repository';
import { GameCache, REDIS_GAME_CACHE } from './repositories/game.cache';

@Module({
  imports: [],
  providers: [
    RedisConfigurationService,
    {
      provide: REDIS_TEST_REPOSITORY,
      useClass: RedisTestRepository,
    },
    {
      provide: REDIS_GAME_CACHE,
      useClass: GameCache,
    },
  ],
  exports: [RedisConfigurationService, REDIS_TEST_REPOSITORY, REDIS_GAME_CACHE],
})
export class RedisModule {}
