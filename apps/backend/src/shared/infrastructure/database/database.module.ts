import { Global, Module } from '@nestjs/common';
import { RedisModule } from './redis/redis.module';
import { PostgresqlModule } from './postgresql/postgresql.module';

@Global()
@Module({
  imports: [RedisModule, PostgresqlModule],
  providers: [],
  exports: [],
})
export class DatabaseModule {}
