import { Module } from '@nestjs/common';
import { IGDBModule } from './infrastructure/external/igdb/igdb.module';
import { GAME_REPOSITORY } from './domain/ports/game.repository.interface';
import { CompositeGameRepository } from './infrastructure/persistance/composite/repositories/composite.game.repository';
import { PrismaGameRepository } from './infrastructure/persistance/database/postgres/repositories/game.repository';
import { GameCache } from './infrastructure/persistance/cache/redis/repositories/game.cache';
import { RedisModule } from '../../shared/infrastructure/database/redis/redis.module';
import { PostgresqlModule } from '../../shared/infrastructure/database/postgresql/postgresql.module';
import { GameController } from './infrastructure/http/controllers/game.controller';
import { SearchGameUseCase } from './application/use-cases/search-game.use-case';

@Module({
  imports: [IGDBModule, RedisModule, PostgresqlModule],
  controllers: [GameController],
  providers: [
    PrismaGameRepository,
    GameCache,
    {
      provide: GAME_REPOSITORY,
      useClass: CompositeGameRepository,
    },
    SearchGameUseCase,
  ],
  exports: [GAME_REPOSITORY],
})
export class GameModule {}
