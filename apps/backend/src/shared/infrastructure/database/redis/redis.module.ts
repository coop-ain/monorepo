import { Module } from '@nestjs/common';
import { RedisConfigurationService } from './redis.configuration.service';

@Module({
  imports: [],
  providers: [RedisConfigurationService],
  exports: [RedisConfigurationService],
})
export class RedisModule {}
