import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

@Injectable()
export class AnnouncementReminderQueueService {
  //Injection de la queue enregistrée dans le module
  constructor(@InjectQueue('reminders') private readonly reminderQueue: Queue) {}

  async scheduleReminder(announcementId: string, sessionDate: number): Promise<void> {
    const now = Math.floor(Date.now() / 1000);
    const reminderTime = sessionDate - 3600; // 1h avant
    const delay = (reminderTime - now) * 1000;

    if (delay > 0) {
      await this.reminderQueue.add(
        'send-reminder',
        { announcementId },
        {
          delay,
          jobId: `reminder-${announcementId}`,
          removeOnComplete: 10,
          removeOnFail: 50,
        }
      );
    }
  }

  async cancelReminder(announcementId: string): Promise<void> {
    const job = await this.reminderQueue.getJob(`reminder-${announcementId}`);
    if (job) {
      await job.remove();
    }
  }

  async rescheduleReminder(announcementId: string, newSessionDate: number): Promise<void> {
    await this.cancelReminder(announcementId);
    await this.scheduleReminder(announcementId, newSessionDate);
  }
}
