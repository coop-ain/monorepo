import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from '../shared/infrastructure/database/database.module';
import { AuthModule } from '../modules/auth/auth.module';
import { UserModule } from '../modules/user/user.module';
import { GameModule } from '../modules/game/game.module';
import { SentryGlobalFilter, SentryModule } from '@sentry/nestjs/setup';
import { APP_FILTER } from '@nestjs/core';
import { JwtCookieAuthGuard } from '../shared/infrastructure/http/guards/jwt-cookie-auth.guard';
import { OptionalJwtCookieGuard } from '../shared/infrastructure/http/guards/optional-jwt-cookie.guard';
import { AnnouncementModule } from '../modules/announcement/announcement.module';
import { TasksModule } from '../modules/tasks/tasks.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { NotificationModule } from '../modules/notification/notification.module';
import { BullConfigModule } from '../shared/infrastructure/tools/bull/bull-config.module';

@Module({
  imports: [
    SentryModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`,
      ignoreEnvFile: process.env.NODE_ENV === 'production',
    }),
    BullConfigModule,
    EventEmitterModule.forRoot(),
    DatabaseModule,
    AuthModule,
    UserModule,
    GameModule,
    AnnouncementModule,
    TasksModule,
    NotificationModule,
  ],
  controllers: [AppController],
  providers: [
    //add the SentryGlobalFilter before any other exception filters to the providers of your main module.
    {
      provide: APP_FILTER,
      useClass: SentryGlobalFilter,
    },
    AppService,
    JwtCookieAuthGuard,
    OptionalJwtCookieGuard,
  ],
})
export class AppModule {}
