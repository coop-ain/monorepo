export type NgswActionOperation =
  | 'openWindow'
  | 'focusLastFocusedOrOpen'
  | 'navigateLastFocusedOrOpen'
  | 'sendRequest';

export type NgswAction = {
  operation: NgswActionOperation;
  url: string;
};

export type NgswNotification = {
  notification: {
    title: string;
    body: string;
    data: {
      onActionClick?: Record<string, NgswAction>;
    };
  };
};
