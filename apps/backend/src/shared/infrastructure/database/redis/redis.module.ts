import { Module } from '@nestjs/common';
import { RedisConfigurationService } from './redis.configuration.service';
import { REDIS_TEST_REPOSITORY, RedisTestRepository } from './repositories/test.repository';

@Module({
  imports: [],
  providers: [
    RedisConfigurationService,
    {
      provide: REDIS_TEST_REPOSITORY,
      useClass: RedisTestRepository,
    },
  ],
  exports: [RedisConfigurationService, REDIS_TEST_REPOSITORY],
})
export class RedisModule {}
