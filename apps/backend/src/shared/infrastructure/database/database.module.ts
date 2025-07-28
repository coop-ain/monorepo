import { Global, Module } from '@nestjs/common';
import { RedisModule } from './redis/redis.module';
import { PostgresqlModule } from './postgresql/postgresql.module';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { AUTH_REPOSITORY } from '../../../modules/auth/domain/ports/auth.repository.interface';
import { REDIS_AUTH_CACHE } from './redis/repositories/auth.cache';

@Global()
@Module({
  imports: [RedisModule, PostgresqlModule, HttpModule, ConfigModule],
  providers: [
    {
      provide: AUTH_REPOSITORY,
      useExisting: REDIS_AUTH_CACHE,
    },
  ],
  exports: [AUTH_REPOSITORY],
})
export class DatabaseModule {}
