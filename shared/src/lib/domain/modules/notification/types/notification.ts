export type NotificationAction = {
  name: string;
  title: string;
  url?: string;
};

export type AppNotification = {
  title: string;
  body: string;
  actions?: NotificationAction[];
  targetUrl: string;
  data?: Record<string, unknown>;
};
