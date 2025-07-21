import { Global, Module } from '@nestjs/common';
import { RedisModule } from './redis/redis.module';
import { TEST_REPOSITORY } from '../../../modules/user/domain/ports/test.repository.interface';
import { REDIS_TEST_REPOSITORY } from './redis/repositories/test.repository';

@Global()
@Module({
  imports: [RedisModule],
  providers: [
    {
      provide: TEST_REPOSITORY,
      useExisting: REDIS_TEST_REPOSITORY,
    },
  ],
  exports: [TEST_REPOSITORY],
})
export class DatabaseModule {}
