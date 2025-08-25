// export const env = {
//   production: true,
//   apiUrl: 'https://api.coopain.sirika.me/api',
//   wsUrl: 'https://api.coopain.sirika.me',
//   sentryDsn:
//     'https://55a13e0c4dd92fde69aabb10bbd82936@o4509758678564864.ingest.de.sentry.io/4509758687346768',
// };

export const env = {
  production: true,
  apiUrl: 'http://localhost:3000/api',
  wsUrl: 'http://localhost:3000',
  sentryDsn:
    'https://55a13e0c4dd92fde69aabb10bbd82936@o4509758678564864.ingest.de.sentry.io/4509758687346768',
  vapidPublicKey: 'YOUR_VAPID_PUBLIC_KEY_HERE',
  pwa: {
    enabled: true,
    notifications: {
      icon: '/assets/icons/icon-192x192.png',
      badge: '/assets/icons/icon-72x72.png',
    },
  },
};
