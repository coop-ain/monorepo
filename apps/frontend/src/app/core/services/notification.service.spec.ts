import { NotificationService } from '@frontend/src/app/core/services/notification.service';
import { SwPush } from '@angular/service-worker';
import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

describe('NotificationService', () => {
  let service: NotificationService;
  let mockSwPush: jest.Mocked<SwPush>;
  let mockHttp: jest.Mocked<HttpClient>;

  beforeAll(() => {
    // Mock global Notification API
    (global as any).Notification = {
      permission: 'default',
      requestPermission: jest.fn(),
    };
  });

  afterAll(() => {
    delete (global as any).Notification;
  });

  beforeEach(() => {
    mockSwPush = {
      isEnabled: true,
      requestSubscription: jest.fn(),
    } as any;

    mockHttp = {
      post: jest.fn(),
    } as any;

    TestBed.configureTestingModule({
      providers: [
        NotificationService,
        { provide: SwPush, useValue: mockSwPush },
        { provide: HttpClient, useValue: mockHttp },
      ],
    });

    service = TestBed.inject(NotificationService);
    (Notification.requestPermission as jest.Mock).mockClear();
    (Notification as any).permission = 'default';
  });

  it('should request notification permission and subscribe if granted', async () => {
    const fakeSubscription: any = {
      endpoint: 'https://example.com',
      toJSON: jest.fn().mockReturnValue({
        keys: { p256dh: 'key', auth: 'auth' },
      }),
    };

    (Notification.requestPermission as jest.Mock).mockResolvedValue('granted');
    mockSwPush.requestSubscription.mockResolvedValue(fakeSubscription);
    mockHttp.post.mockReturnValue(of({ success: true }));

    await service.requestNotificationPermission();

    expect(Notification.requestPermission).toHaveBeenCalled();
    expect(mockSwPush.requestSubscription).toHaveBeenCalled();
    expect(mockHttp.post).toHaveBeenCalledWith(
      expect.stringContaining('/notifications/subscribe'),
      {
        endpoint: fakeSubscription.endpoint,
        keys: { p256dh: 'key', auth: 'auth' },
      }
    );
  });

  it('should do nothing if permission is already granted', async () => {
    (Notification as any).permission = 'granted';

    await service.requestNotificationPermission();

    expect(Notification.requestPermission).not.toHaveBeenCalled();
    expect(mockSwPush.requestSubscription).not.toHaveBeenCalled();
    expect(mockHttp.post).not.toHaveBeenCalled();
  });

  it('should handle errors in requestSubscription gracefully', async () => {
    (global as any).Notification.permission = 'default';
    (Notification.requestPermission as jest.Mock).mockResolvedValue('granted');
    mockSwPush.requestSubscription.mockRejectedValue(new Error('SW failed'));

    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    await service.requestNotificationPermission();

    expect(consoleSpy).toHaveBeenCalledWith(
      'Erreur lors de la récupération du subscription:',
      expect.any(Error)
    );

    consoleSpy.mockRestore();
  });

  it('should handle errors in subscribeToBackend gracefully', async () => {
    (global as any).Notification.permission = 'default';
    (Notification.requestPermission as jest.Mock).mockResolvedValue('granted');

    const fakeSubscription: any = {
      endpoint: 'https://example.com',
      toJSON: jest.fn().mockReturnValue({ keys: { p256dh: 'key', auth: 'auth' } }),
    };
    mockSwPush.requestSubscription.mockResolvedValue(fakeSubscription);
    mockHttp.post.mockReturnValue(of({}));
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    // Force an error in subscribeToBackend
    mockHttp.post.mockReturnValueOnce(throwError(() => new Error('HTTP failed')));

    await service.requestNotificationPermission();

    expect(consoleSpy).toHaveBeenCalledWith('Erreur envoi backend:', expect.any(Error));

    consoleSpy.mockRestore();
  });
});
