import { Inject, Logger } from '@nestjs/common';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../ports/announcement-query.handler';
import { WebPushService } from '../../../notification/infrastructure/services/web-push.service';
import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { DiscordBotService } from '../../infrastructure/external/discord/discord-bot.service';
import {
  ANNOUNCEMENT_REPOSITORY,
  IAnnouncementRepository,
} from '../../domain/ports/announcement.repository.interface';

@Processor('announcement-tasks')
export class AnnouncementTaskProcessor {
  private readonly logger = new Logger(AnnouncementTaskProcessor.name);

  constructor(
    @Inject(ANNOUNCEMENT_QUERY_HANDLER)
    private readonly queryHandler: IAnnouncementQueryHandler,
    @Inject(ANNOUNCEMENT_REPOSITORY)
    private readonly announcementRepository: IAnnouncementRepository,
    private readonly webPushService: WebPushService,
    private readonly discordService: DiscordBotService
  ) {}

  @Process('send-reminder')
  async sendReminder(job: Job): Promise<void> {
    const { announcementId } = job.data;
    this.logger.log(`Processing reminder for announcement ${announcementId}`);

    const announcement = await this.queryHandler.findAnnouncementWithDetails(announcementId);

    if (announcement && announcement.participants.length > 0) {
      //En cas d'interruption de service, ne pas envoyer les reminders pour les sessions terminées.
      const timeUntilSession = this.getTimeUntilSession(announcement.announcement.sessionDate);
      // Si la session est déjà passée, ignorer
      if (timeUntilSession <= 60) {
        this.logger.log(`Session ${announcementId} already past, skipping`);
        return;
      }

      const recipientIds = [announcement.owner.id, ...announcement.participants.map(p => p.id)];
      const notification = {
        title: 'Session bientôt !',
        body: `Votre session "${announcement.announcement.title}" commence dans 1 heure`,
        targetUrl: '/',
      };

      if (timeUntilSession < 3600) {
        const minutesLeft = Math.round(timeUntilSession / 60);
        notification.body = `Votre session "${announcement.announcement.title}" commence dans ${minutesLeft} minutes`;
      }

      this.logger.log(`Sending reminder notification to ${recipientIds.length} users`);
      await this.webPushService.sendToUsers(recipientIds, notification);
    }
  }

  @Process('create-discord-channel')
  async createDiscordChannel(job: Job): Promise<void> {
    const { announcementId } = job.data;
    this.logger.log(`Processing creation of Discord Channel for announcement ${announcementId}`);

    const announcement = await this.queryHandler.findAnnouncementForDiscordChannel(announcementId);

    if (announcement && announcement.participants.length > 0) {
      const channelName = this.discordService.createChannelName(
        announcementId,
        announcement.announcement.title
      );
      const recipientIds = [...announcement.participants.map(p => p.discordId)];
      let channelId: string;
      try {
        channelId = await this.discordService.createVoiceChannelWithParticipants(
          channelName,
          announcement.owner.discordId,
          recipientIds
        );
        this.logger.log(
          `Successfully created channel ${channelId} on Discord for announcement ${announcementId}`
        );
      } catch (error) {
        this.logger.error(
          `Failed to create Discord channel for announcement ${announcementId}: ${error.message}`
        );
      }
      await this.announcementRepository.updateDiscordChannelId(announcementId, channelId);
    }
  }

  @Process('cleanup-discord-channel')
  async cleanupDiscordChannel(job: Job): Promise<void> {
    const { announcementId } = job.data;

    const announcement = await this.queryHandler.findAnnouncementForDiscordChannel(announcementId);
    if (announcement?.announcement?.discordChannelId) {
      await this.discordService.deleteVoiceChannel(announcement.announcement.discordChannelId);
      await this.announcementRepository.updateDiscordChannelId(announcementId, null);
      this.logger.log(`Discord Channel of announcement ${announcementId} has been cleaned up`);
    }
  }

  private getTimeUntilSession(sessionDate: number): number {
    const now = Math.floor(Date.now() / 1000);
    return sessionDate - now;
  }
}
