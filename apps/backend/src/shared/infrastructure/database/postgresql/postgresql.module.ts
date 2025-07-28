import { Module } from '@nestjs/common';
import { PrismaClient } from './prisma/generated/prisma/client';
import { POSTGRES_GAME_REPOSITORY, PrismaGameRepository } from './repositories/game.repository';

@Module({
  providers: [
    PrismaClient,
    {
      provide: POSTGRES_GAME_REPOSITORY,
      useClass: PrismaGameRepository,
    },
  ],
  exports: [POSTGRES_GAME_REPOSITORY],
})
export class PostgresqlModule {}
