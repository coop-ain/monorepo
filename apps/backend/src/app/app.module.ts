import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TestController } from '../modules/user/interfaces/controllers/test.controller';
import { DatabaseModule } from '../shared/infrastructure/database/database.module';
import { TestUseCase } from '../modules/user/application/use-cases/test.use-case';
import { IGDBModule } from '../shared/infrastructure/external/igdb/igdb.module';
import { SearchGameUseCase } from '../modules/game/application/use-cases/search-game.use-case';
import { GameController } from '../modules/game/interfaces/controllers/game.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`,
      ignoreEnvFile: process.env.NODE_ENV === 'production',
    }),
    DatabaseModule,
    IGDBModule,
  ],
  controllers: [AppController, TestController, GameController],
  providers: [AppService, TestUseCase, SearchGameUseCase],
})
export class AppModule {}
