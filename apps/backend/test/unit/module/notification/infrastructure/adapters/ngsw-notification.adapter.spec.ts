import { NgswNotificationAdapter } from '../../../../../../src/modules/notification/infrastructure/adapters/ngsw-notification.adapter';
import { AppNotification } from '../../../../../../../../shared/src';

describe('NgswNotificationAdapter', () => {
  describe('toPayload', () => {
    it('should map notification without actions correctly', () => {
      const input: AppNotification = {
        title: 'Hello',
        body: 'World',
        targetUrl: '/home',
      };

      const result = NgswNotificationAdapter.toPayload(input);

      expect(result).toEqual({
        notification: {
          title: 'Hello',
          body: 'World',
          data: {
            onActionClick: {
              default: {
                operation: 'navigateLastFocusedOrOpen',
                url: '/home',
              },
            },
          },
        },
      });
    });

    it('should map notification with actions correctly', () => {
      const input: AppNotification = {
        title: 'Hello',
        body: 'World',
        targetUrl: '/home',
        actions: [
          { name: 'action1', url: '/a1' },
          { name: 'action2' }, // pas de url, fallback sur targetUrl
        ],
      } as any;

      const result = NgswNotificationAdapter.toPayload(input);

      expect(result.notification.data.onActionClick).toEqual({
        default: { operation: 'navigateLastFocusedOrOpen', url: '/home' },
        action1: { operation: 'openWindow', url: '/a1' },
        action2: { operation: 'openWindow', url: '/home' }, // fallback
      });
    });

    it('should handle empty actions array gracefully', () => {
      const input: AppNotification = {
        title: 'Test',
        body: 'Body',
        targetUrl: '/dashboard',
        actions: [],
      };

      const result = NgswNotificationAdapter.toPayload(input);

      expect(result.notification.data.onActionClick).toEqual({
        default: { operation: 'navigateLastFocusedOrOpen', url: '/dashboard' },
      });
    });
  });
});
