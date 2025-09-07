import { Module } from '@nestjs/common';
import { USER_REPOSITORY } from './domain/ports/user.repository.interface';
import { PrismaUserRepository } from './infrastructure/persistance/postgres/repositories/user.repository';
import { PostgresqlModule } from '../../shared/infrastructure/database/postgresql/postgresql.module';
import { UserController } from './infrastructure/http/controller/user.controller';
import { GetMyProfileUseCase } from './application/use-cases/get-my-profile.use-case';
import { UpdateMyProfileUseCase } from './application/use-cases/update-my-profile.use-case';
import { DeleteMyAccountUseCase } from './application/use-cases/delete-my-account.use-case';
import { ExportMyDataUseCase } from './application/use-cases/export-my-data.use-case';
import { AddGameToLibraryUseCase } from './application/use-cases/add-game-to-library.use-case';
import { GameModule } from '../game/game.module';
import { RemoveGameFromLibraryUseCase } from './application/use-cases/remove-game-from-library.use-case';
import { GetMyLibraryUseCase } from './application/use-cases/get-my-library.use-case';
import { LIBRARY_QUERY_HANDLER } from './application/ports/library-query.handler';
import { PrismaLibraryQueryRepository } from './infrastructure/persistance/postgres/repositories/library-query.repository';
import { UserGateway } from './infrastructure/websocket/user.gateway';

@Module({
  imports: [PostgresqlModule, GameModule],
  controllers: [UserController],
  providers: [
    {
      provide: USER_REPOSITORY,
      useClass: PrismaUserRepository,
    },
    {
      provide: LIBRARY_QUERY_HANDLER,
      useClass: PrismaLibraryQueryRepository,
    },
    GetMyProfileUseCase,
    UpdateMyProfileUseCase,
    DeleteMyAccountUseCase,
    ExportMyDataUseCase,
    AddGameToLibraryUseCase,
    RemoveGameFromLibraryUseCase,
    GetMyLibraryUseCase,
    UserGateway,
  ],
  exports: [USER_REPOSITORY, LIBRARY_QUERY_HANDLER],
})
export class UserModule {}
