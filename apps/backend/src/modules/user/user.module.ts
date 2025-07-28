import { Module } from '@nestjs/common';
import { USER_REPOSITORY } from './domain/ports/user.repository.interface';
import { PrismaUserRepository } from './infrastructure/persistance/postgres/repositories/user.repository';
import { PostgresqlModule } from '../../shared/infrastructure/database/postgresql/postgresql.module';

@Module({
  imports: [PostgresqlModule],
  controllers: [],
  providers: [
    {
      provide: USER_REPOSITORY,
      useClass: PrismaUserRepository,
    },
  ],
  exports: [USER_REPOSITORY],
})
export class UserModule {}
