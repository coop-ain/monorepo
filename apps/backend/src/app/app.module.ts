import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from '../shared/infrastructure/database/database.module';
import { IGDBModule } from '../shared/infrastructure/external/igdb/igdb.module';
import { SearchGameUseCase } from '../modules/game/application/use-cases/search-game.use-case';
import { GameController } from '../modules/game/infrastructure/http/controllers/game.controller';
import { AuthModule } from '../modules/auth/auth.module';
import { UserModule } from '../modules/user/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`,
      ignoreEnvFile: process.env.NODE_ENV === 'production',
    }),
    DatabaseModule,
    IGDBModule,
    AuthModule,
    UserModule,
  ],
  controllers: [AppController, GameController],
  providers: [AppService, SearchGameUseCase],
})
export class AppModule {}
