import { Inject, Logger } from '@nestjs/common';
import {
  ANNOUNCEMENT_QUERY_HANDLER,
  IAnnouncementQueryHandler,
} from '../ports/announcement-query.handler';
import { WebPushService } from '../../../notification/infrastructure/services/web-push.service';
import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';

@Processor('reminders')
export class SendAnnouncementReminderTask {
  private readonly logger = new Logger(SendAnnouncementReminderTask.name);

  constructor(
    @Inject(ANNOUNCEMENT_QUERY_HANDLER)
    private readonly queryHandler: IAnnouncementQueryHandler,
    private readonly webPushService: WebPushService
  ) {}

  @Process('send-reminder')
  async sendReminder(job: Job): Promise<void> {
    const { announcementId } = job.data;
    this.logger.log(`Processing reminder for announcement ${announcementId}`);

    const announcement = await this.queryHandler.findAnnouncementWithDetails(announcementId);

    if (announcement && announcement.participants.length > 0) {
      //En cas d'interruption de service, ne pas envoyer les reminders pour les sessions terminées.
      const now = Math.floor(Date.now() / 1000);
      const sessionTime = announcement.announcement.sessionDate;
      const timeUntilSession = sessionTime - now;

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
}
