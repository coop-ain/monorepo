// MOCK EN PREMIER - avant tous les imports
import { Test, TestingModule } from '@nestjs/testing';
import { WebPushService } from '../../../../../../src/modules/notification/infrastructure/services/web-push.service';
import { ConfigService } from '@nestjs/config';
import * as webpush from 'web-push';
import { NgswNotificationAdapter } from '../../../../../../src/modules/notification/infrastructure/adapters/ngsw-notification.adapter';
import { AppNotification } from '../../../../../../../../shared/src';
import { NotificationSubscriptionRepository } from '../../../../../../src/modules/notification/infrastructure/persistance/database/postgres/notification-subscription.repository';

jest.mock(
  '../../../../../../src/modules/notification/infrastructure/persistance/database/postgres/notification-subscription.repository',
  () => ({
    NotificationSubscriptionRepository: jest.fn().mockImplementation(() => ({
      findByUserIds: jest.fn(),
    })),
  })
);

jest.mock('web-push', () => ({
  setVapidDetails: jest.fn(),
  sendNotification: jest.fn(),
}));

describe('WebPushService', () => {
  let service: WebPushService;
  let mockRepo: jest.Mocked<NotificationSubscriptionRepository>;
  let loggerSpy: jest.SpyInstance;
  const mockConfig = {
    get: jest.fn((key: string) => {
      switch (key) {
        case 'EMAIL':
          return 'test@example.com';
        case 'VAPID_PUBLIC_KEY':
          return 'public';
        case 'VAPID_PRIVATE_KEY':
          return 'private';
        default:
          return undefined;
      }
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WebPushService,
        { provide: ConfigService, useValue: mockConfig },
        { provide: NotificationSubscriptionRepository, useValue: { findByUserIds: jest.fn() } },
      ],
    }).compile();

    service = module.get(WebPushService);
    mockRepo = module.get(NotificationSubscriptionRepository);
    loggerSpy = jest.spyOn(service['logger'], 'error').mockImplementation();
  });

  beforeEach(() => {
    (webpush.sendNotification as jest.Mock).mockClear();
    mockRepo.findByUserIds.mockClear();
  });
  afterEach(() => {
    loggerSpy.mockRestore();
  });

  it('should initialize VAPID details on construction', () => {
    const webpush = require('web-push');
    expect(webpush.setVapidDetails).toHaveBeenCalledWith(
      'mailto:test@example.com',
      'public',
      'private'
    );
  });

  it('should send notifications to all subscriptions', async () => {
    const subscriptions = [
      { endpoint: 'e1', p256dhKey: 'k1', authKey: 'a1' },
      { endpoint: 'e2', p256dhKey: 'k2', authKey: 'a2' },
    ] as any;

    mockRepo.findByUserIds.mockResolvedValue(subscriptions);

    const payload: AppNotification = { title: 'Test', body: 'Body', targetUrl: '/' };
    const spyAdapter = jest
      .spyOn(NgswNotificationAdapter, 'toPayload')
      .mockReturnValue({ fake: 'payload' } as any);

    await service.sendToUsers(['u1', 'u2'], payload);

    expect(mockRepo.findByUserIds).toHaveBeenCalledWith(['u1', 'u2']);
    expect(spyAdapter).toHaveBeenCalledWith(payload);
    expect(webpush.sendNotification).toHaveBeenCalledTimes(2);
    expect(webpush.sendNotification).toHaveBeenCalledWith(
      { endpoint: 'e1', keys: { p256dh: 'k1', auth: 'a1' } },
      JSON.stringify({ fake: 'payload' })
    );
    expect(webpush.sendNotification).toHaveBeenCalledWith(
      { endpoint: 'e2', keys: { p256dh: 'k2', auth: 'a2' } },
      JSON.stringify({ fake: 'payload' })
    );
  });

  it('should handle empty subscription list gracefully', async () => {
    mockRepo.findByUserIds.mockResolvedValue([]);
    const payload: AppNotification = { title: 'Test', body: 'Body', targetUrl: '/' };

    await service.sendToUsers(['u1'], payload);

    expect(webpush.sendNotification).not.toHaveBeenCalled();
  });

  it('should catch errors from individual subscriptions', async () => {
    const subscriptions = [{ endpoint: 'e1', p256dhKey: 'k1', authKey: 'a1' }] as any;
    mockRepo.findByUserIds.mockResolvedValue(subscriptions);

    const error = new Error('Push failed');
    (webpush.sendNotification as jest.Mock).mockRejectedValueOnce(error);

    const payload: AppNotification = { title: 'Test', body: 'Body', targetUrl: '/' };
    await service.sendToUsers(['u1'], payload);

    expect(loggerSpy).toHaveBeenCalledWith('Failed to send push notification:', 'Push failed');
  });
});
