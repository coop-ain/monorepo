import { Global, Module } from '@nestjs/common';
import { RedisModule } from './redis/redis.module';
import { TEST_REPOSITORY } from '../../../modules/user/domain/ports/test.repository.interface';
import { REDIS_TEST_REPOSITORY } from './redis/repositories/test.repository';
import { GAME_REPOSITORY } from '../../../modules/game/domain/ports/game.repository.interface';
import { CompositeGameRepository } from './composite/repositories/composite.game.repository';
import { PostgresqlModule } from './postgresql/postgresql.module';
import { IGDBService } from '../external/igdb/igdb.service';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';

@Global()
@Module({
  imports: [RedisModule, PostgresqlModule, HttpModule, ConfigModule],
  providers: [
    IGDBService,
    {
      provide: TEST_REPOSITORY,
      useExisting: REDIS_TEST_REPOSITORY,
    },
    {
      provide: GAME_REPOSITORY,
      useClass: CompositeGameRepository,
    },
  ],
  exports: [TEST_REPOSITORY, GAME_REPOSITORY],
})
export class DatabaseModule {}
