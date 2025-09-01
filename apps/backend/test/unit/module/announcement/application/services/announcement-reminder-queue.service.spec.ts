import { Test, TestingModule } from '@nestjs/testing';
import { AnnouncementReminderQueueService } from '../../../../../../src/modules/announcement/application/services/announcement-reminder-queue.service';
import { Job, Queue } from 'bull';
import { getQueueToken } from '@nestjs/bull';

describe('AnnouncementReminderQueueService', () => {
  let service: AnnouncementReminderQueueService;
  let mockQueue: jest.Mocked<Queue>;

  const now = Math.floor(Date.now() / 1000);

  beforeEach(async () => {
    mockQueue = {
      add: jest.fn(),
      getJob: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnnouncementReminderQueueService,
        { provide: getQueueToken('reminders'), useValue: mockQueue },
      ],
    }).compile();

    service = module.get(AnnouncementReminderQueueService);
  });

  beforeEach(() => {
    jest.useFakeTimers({ now: now * 1000 });
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('scheduleReminder', () => {
    it('should add a job with correct delay', async () => {
      const sessionDate = now + 7200; // 2h from now
      await service.scheduleReminder('a1', sessionDate);

      expect(mockQueue.add).toHaveBeenCalledWith(
        'send-reminder',
        { announcementId: 'a1' },
        expect.objectContaining({
          delay: 3600 * 1000, // 1h in ms
          jobId: 'reminder-a1',
          removeOnComplete: 10,
          removeOnFail: 50,
        })
      );
    });

    it('should not add a job if reminder time is in the past', async () => {
      const sessionDate = now - 100; // already passed
      await service.scheduleReminder('a2', sessionDate);

      expect(mockQueue.add).not.toHaveBeenCalled();
    });
  });

  describe('cancelReminder', () => {
    it('should remove existing job', async () => {
      const mockJob = { remove: jest.fn().mockResolvedValue(undefined) } as unknown as Job;
      mockQueue.getJob.mockResolvedValue(mockJob);

      await service.cancelReminder('a1');

      expect(mockQueue.getJob).toHaveBeenCalledWith('reminder-a1');
      expect(mockJob.remove).toHaveBeenCalled();
    });

    it('should do nothing if job does not exist', async () => {
      mockQueue.getJob.mockResolvedValue(null);

      await service.cancelReminder('a2');

      expect(mockQueue.getJob).toHaveBeenCalledWith('reminder-a2');
    });
  });

  describe('rescheduleReminder', () => {
    it('should cancel then schedule a new reminder', async () => {
      const mockJob = { remove: jest.fn().mockResolvedValue(undefined) } as unknown as Job;
      mockQueue.getJob.mockResolvedValue(mockJob);

      const sessionDate = now + 7200;
      await service.rescheduleReminder('a3', sessionDate);

      expect(mockQueue.getJob).toHaveBeenCalledWith('reminder-a3');
      expect(mockJob.remove).toHaveBeenCalled();
      expect(mockQueue.add).toHaveBeenCalledWith(
        'send-reminder',
        { announcementId: 'a3' },
        expect.objectContaining({
          delay: 3600 * 1000,
        })
      );
    });
  });
});
