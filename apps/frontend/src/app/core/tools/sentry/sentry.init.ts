import * as Sentry from '@sentry/angular';
import { env } from '../../../../environments/environment';
import { getSentryConfig } from '@shared/src/lib/tools/sentry/sentry.config';

export function initializeSentry(): void {
  const sentryDsn = env.sentryDsn;

  if (!sentryDsn) {
    console.warn('Sentry DSN not configured');
    return;
  }
  const baseConfig = getSentryConfig({
    dsn: sentryDsn,
    environment: env.production ? 'production' : 'development',
    component: 'FRONTEND',
    production: env.production,
  });

  Sentry.init({
    ...baseConfig,
    // Intégrations spécifiques au frontend
    integrations: [Sentry.browserTracingIntegration()],
  });
  console.log('Sentry initialized');
}
