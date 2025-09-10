import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

type TaskType = 'send-reminder' | 'create-discord-channel' | 'cleanup-discord-channel';

interface TaskConfig {
  type: TaskType;
  timing: 'before' | 'after';
  delayInSeconds: number;
}

@Injectable()
export class AnnouncementTaskService {
  private readonly logger = new Logger(AnnouncementTaskService.name);

  private readonly taskConfigs: Record<TaskType, TaskConfig> = {
    'send-reminder': { type: 'send-reminder', timing: 'before', delayInSeconds: 3600 },
    'create-discord-channel': {
      type: 'create-discord-channel',
      timing: 'before',
      delayInSeconds: 3600,
    },
    'cleanup-discord-channel': {
      type: 'cleanup-discord-channel',
      timing: 'after',
      delayInSeconds: 43200,
    },
  };

  constructor(@InjectQueue('announcement-tasks') private readonly taskQueue: Queue) {}

  async scheduleReminder(announcementId: string, sessionDate: number): Promise<void> {
    await this.scheduleTask('send-reminder', announcementId, sessionDate);
  }

  async scheduleCreateDiscordChannel(announcementId: string, sessionDate: number): Promise<void> {
    await this.scheduleTask('create-discord-channel', announcementId, sessionDate);
  }

  async scheduleCleanupDiscordChannel(announcementId: string, sessionDate: number): Promise<void> {
    await this.scheduleTask('cleanup-discord-channel', announcementId, sessionDate);
  }

  async cancelReminder(announcementId: string): Promise<void> {
    await this.cancelTask('send-reminder', announcementId);
  }

  async cancelCreateDiscordChannel(announcementId: string): Promise<void> {
    await this.cancelTask('create-discord-channel', announcementId);
  }

  async cancelCleanupDiscordChannel(announcementId: string): Promise<void> {
    await this.cancelTask('cleanup-discord-channel', announcementId);
  }

  async rescheduleReminder(announcementId: string, newSessionDate: number): Promise<void> {
    await this.rescheduleTask('send-reminder', announcementId, newSessionDate);
  }

  async rescheduleCreateDiscordChannel(
    announcementId: string,
    newSessionDate: number
  ): Promise<void> {
    await this.rescheduleTask('create-discord-channel', announcementId, newSessionDate);
  }

  async rescheduleCleanupDiscordChannel(
    announcementId: string,
    newSessionDate: number
  ): Promise<void> {
    await this.rescheduleTask('cleanup-discord-channel', announcementId, newSessionDate);
  }

  private async scheduleTask(
    taskType: TaskType,
    announcementId: string,
    sessionDate: number
  ): Promise<void> {
    const config = this.taskConfigs[taskType];
    const now = Math.floor(Date.now() / 1000);

    const targetTime =
      config.timing === 'before'
        ? sessionDate - config.delayInSeconds
        : sessionDate + config.delayInSeconds;

    const delay = (targetTime - now) * 1000;

    if (delay > 0) {
      await this.taskQueue.add(
        taskType,
        { announcementId },
        {
          delay,
          jobId: `${taskType}-${announcementId}`,
          removeOnComplete: 10,
          removeOnFail: 50,
        }
      );
      const ISODate = new Date(targetTime * 1000).toISOString();
      this.logger.log(`${taskType} scheduled for announcement ${announcementId} at ${ISODate}`);
    } else {
      this.logger.warn(`${taskType} NOT scheduled - delay is ${delay}ms (target in the past)`);
    }
  }

  private async cancelTask(taskType: TaskType, announcementId: string): Promise<void> {
    const job = await this.taskQueue.getJob(`${taskType}-${announcementId}`);
    if (job) {
      await job.remove();
    }
  }

  private async rescheduleTask(
    taskType: TaskType,
    announcementId: string,
    newSessionDate: number
  ): Promise<void> {
    await this.cancelTask(taskType, announcementId);
    await this.scheduleTask(taskType, announcementId, newSessionDate);
  }
}
