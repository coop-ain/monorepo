import * as Sentry from '@sentry/angular';
import { env } from '../../../environments/environment';

export function initializeSentry(): void {
  //TODO add env.production &&
  if (env.sentryDsn) {
    Sentry.init({
      dsn: env.sentryDsn,
      sendDefaultPii: true,
      environment: env.production ? 'production' : 'development',
      integrations: [Sentry.browserTracingIntegration()],
      tracesSampleRate: 1,
      beforeSend(event) {
        event.tags = {
          ...event.tags,
          component: 'FRONTEND',
          // build_version: '1.2.3',
        };
        console.log('beforeSend', event);
        if (event.user) {
          delete event.user.email;
          delete event.user.ip_address;
        }
        if (event.request?.headers) {
          delete event.request.headers['Authorization'];
          delete event.request.headers['Cookie'];
        }
        // ❌ Ignorer les erreurs 404 normales
        // if (
        //   event.request?.url?.includes('/api/') &&
        //   event.contexts?.response?.status_code === 404
        // ) {
        //   return null;
        // }
        return event;
      },
    });
    console.log('Sentry initialized');
  }
}
