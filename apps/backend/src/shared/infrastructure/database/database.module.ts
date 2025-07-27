import { Global, Module } from '@nestjs/common';
import { RedisModule } from './redis/redis.module';
import { CompositeGameRepository } from './composite/repositories/composite.game.repository';
import { PostgresqlModule } from './postgresql/postgresql.module';
import { IGDBService } from '../external/igdb/igdb.service';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { GAME_REPOSITORY } from '../../../modules/game/domain/ports/game.repository.interface';
import { AUTH_REPOSITORY } from '../../../modules/auth/domain/ports/auth.repository.interface';
import { CompositeAuthRepository } from './composite/repositories/composite.auth.repository';

@Global()
@Module({
  imports: [RedisModule, PostgresqlModule, HttpModule, ConfigModule],
  providers: [
    IGDBService,
    {
      provide: GAME_REPOSITORY,
      useClass: CompositeGameRepository,
    },
    {
      provide: AUTH_REPOSITORY,
      useClass: CompositeAuthRepository,
    },
  ],
  exports: [GAME_REPOSITORY, AUTH_REPOSITORY],
})
export class DatabaseModule {}
