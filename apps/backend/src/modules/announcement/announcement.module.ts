import { forwardRef, Module } from '@nestjs/common';
import { ANNOUNCEMENT_REPOSITORY } from './domain/ports/announcement.repository.interface';
import { PrismaAnnouncementRepository } from './infrastructure/persistance/database/postgres/announcement.repository';
import { PostgresqlModule } from '../../shared/infrastructure/database/postgresql/postgresql.module';
import { PrismaAnnouncementQueryRepository } from './infrastructure/persistance/database/postgres/announcement-query.repository';
import { ANNOUNCEMENT_QUERY_HANDLER } from './application/ports/announcement-query.handler';
import { AnnouncementController } from './infrastructure/http/controllers/announcement.controller';
import { PostAnnouncementUseCase } from './application/use-cases/post-announcement.use-case';
import { UpdateAnnouncementUseCase } from './application/use-cases/update-announcement.use-case';
import { JoinAnnouncementUseCase } from './application/use-cases/join-announcement.use-case';
import { LeaveAnnouncementUseCase } from './application/use-cases/leave-announcement.use-case';
import { GetGameAnnouncementsUseCase } from './application/use-cases/get-game-announcements.use-case';
import { GetMyJoinedAnnouncementsUseCase } from './application/use-cases/get-my-joined-announcements.use-case';
import { GetMyPostedAnnouncementsUseCase } from './application/use-cases/get-my-posted-announcements.use-case';
import { CancelAnnouncementUseCase } from './application/use-cases/cancel-announcement.use-case';
import { AuthModule } from '../auth/auth.module';
import { GetAnnouncementDetailsUseCase } from './application/use-cases/get-announcement-details.use-case';
import { NotificationModule } from '../notification/notification.module';
import { UserModule } from '../user/user.module';

@Module({
  imports: [PostgresqlModule, forwardRef(() => AuthModule), UserModule, NotificationModule],
  controllers: [AnnouncementController],
  providers: [
    {
      provide: ANNOUNCEMENT_REPOSITORY,
      useClass: PrismaAnnouncementRepository,
    },
    {
      provide: ANNOUNCEMENT_QUERY_HANDLER,
      useClass: PrismaAnnouncementQueryRepository,
    },
    PostAnnouncementUseCase,
    UpdateAnnouncementUseCase,
    JoinAnnouncementUseCase,
    LeaveAnnouncementUseCase,
    GetGameAnnouncementsUseCase,
    GetMyJoinedAnnouncementsUseCase,
    GetMyPostedAnnouncementsUseCase,
    CancelAnnouncementUseCase,
    GetAnnouncementDetailsUseCase,
  ],
  exports: [ANNOUNCEMENT_REPOSITORY, ANNOUNCEMENT_QUERY_HANDLER],
})
export class AnnouncementModule {}
