import { AppNotification } from '@shared/src/lib/domain/modules/notification/types/notification';
import { NgswAction, NgswNotification } from '../types/ngsw-notification';

export class NgswNotificationAdapter {
  static toPayload(notification: AppNotification): NgswNotification {
    const onActionClick: Record<string, NgswAction> = {
      default: {
        operation: 'navigateLastFocusedOrOpen',
        url: notification.targetUrl,
      },
    };

    notification.actions?.forEach(action => {
      onActionClick[action.name] = {
        operation: 'openWindow',
        url: action.url || notification.targetUrl,
      };
    });

    return {
      notification: {
        title: notification.title,
        body: notification.body,
        data: {
          onActionClick: onActionClick,
        },
      },
    };
  }
}
