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
import { CqrsModule } from '@nestjs/cqrs';
import { AnnouncementStatusChangedHandler } from './application/event-handlers/announcement-status-changed.handler';
import { ParticipantJoinedHandler } from './application/event-handlers/participant-joined.handler';
import { ParticipantLeftHandler } from './application/event-handlers/participant-left.handler';
import { DomainEventPublisher } from '../../shared/application/services/domain-event-publisher.service';
import { BullModule } from '@nestjs/bull';
import { AnnouncementCreatedHandler } from './application/event-handlers/announcement-created.handler';
import { SessionDateUpdatedHandler } from './application/event-handlers/session-date-updated.handler';
import { SendAnnouncementReminderTask } from './application/scheduled-tasks/send-announcement-reminder-task';
import { AnnouncementReminderQueueService } from './application/services/announcement-reminder-queue.service';
import { AnnouncementGateway } from './infrastructure/websocket/announcement.gateway';
import { GetJoinableAnnouncementCountUseCase } from './application/use-cases/get-joinable-announcement-count.use-case';
import { DiscordBotService } from './infrastructure/external/discord/discord-bot.service';

@Module({
  imports: [
    PostgresqlModule,
    forwardRef(() => AuthModule),
    UserModule,
    NotificationModule,
    CqrsModule,
    BullModule.registerQueue({ name: 'reminders' }),
  ],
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
    AnnouncementStatusChangedHandler,
    ParticipantLeftHandler,
    ParticipantJoinedHandler,
    DomainEventPublisher,
    AnnouncementCreatedHandler,
    SessionDateUpdatedHandler,
    AnnouncementReminderQueueService,
    SendAnnouncementReminderTask,
    GetJoinableAnnouncementCountUseCase,
    AnnouncementGateway,
    DiscordBotService,
  ],
  exports: [ANNOUNCEMENT_REPOSITORY, ANNOUNCEMENT_QUERY_HANDLER],
})
export class AnnouncementModule {}
