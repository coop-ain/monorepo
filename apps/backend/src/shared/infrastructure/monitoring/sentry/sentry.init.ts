import * as Sentry from '@sentry/nestjs';
import { getSentryConfig } from '@shared/src/lib/tools/sentry/sentry.config';

const sentryDsn = process.env.SENTRY_DSN;

if (sentryDsn) {
  const baseConfig = getSentryConfig({
    dsn: sentryDsn,
    environment: process.env.NODE_ENV || 'development',
    component: 'BACKEND',
    production: process.env.NODE_ENV === 'production',
  });
  Sentry.init({
    ...baseConfig,
    // Intégrations spécifiques au backend
    integrations: [Sentry.prismaIntegration()],
  });
  console.log('🎯 Sentry Backend initialized');
}
