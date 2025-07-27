import { Module } from '@nestjs/common';
import { PrismaClient } from './prisma/generated/prisma/client';
import { POSTGRES_GAME_REPOSITORY, PrismaGameRepository } from './repositories/game.repository';
import { POSTGRES_AUTH_REPOSITORY, PrismaAuthRepository } from './repositories/auth.repository';

@Module({
  providers: [
    PrismaClient,
    {
      provide: POSTGRES_GAME_REPOSITORY,
      useClass: PrismaGameRepository,
    },
    {
      provide: POSTGRES_AUTH_REPOSITORY,
      useClass: PrismaAuthRepository,
    },
  ],
  exports: [POSTGRES_GAME_REPOSITORY, POSTGRES_AUTH_REPOSITORY],
})
export class PostgresqlModule {}
