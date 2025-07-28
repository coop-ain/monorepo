import { Module } from '@nestjs/common';
import { PrismaClient } from '../../shared/infrastructure/database/postgresql/prisma/generated/prisma/client';
import { USER_REPOSITORY } from './domain/ports/user.repository.interface';
import { PrismaUserRepository } from './infrastructure/persistance/postgres/repositories/user.repository';

@Module({
  imports: [],
  controllers: [],
  providers: [
    PrismaClient,
    {
      provide: USER_REPOSITORY,
      useClass: PrismaUserRepository,
    },
  ],
  exports: [USER_REPOSITORY],
})
export class UserModule {}
