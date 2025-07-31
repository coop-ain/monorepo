import * as Sentry from '@sentry/nestjs';

const sentryDsn = process.env.SENTRY_DSN;
const environment = process.env.NODE_ENV || 'development';

if (sentryDsn) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN || '',
    environment,
    // Setting this option to true will send default PII data to Sentry.
    // For example, automatic IP address collection on events
    sendDefaultPii: true,
    tracesSampleRate: 1.0, //Todo change to : environment === 'production' ? 0.1 : 1.0
    beforeSend(event) {
      // Filtrer les données sensibles
      if (event.request) {
        if (event.request.headers) {
          delete event.request.headers['authorization'];
          delete event.request.headers['cookie'];
          delete event.request.headers['x-api-key'];
        }

        // Masquer les mots de passe dans les URLs
        if (event.request.url) {
          event.request.url = event.request.url.replace(/(password|token|key)=[^&\s]*/gi, '$1=***');
        }
      }

      // Supprimer les variables d'environnement du contexte
      if (event.contexts?.runtime) {
        delete event.contexts.runtime;
      }

      console.warn('🚨 Sentry Backend Event:', {
        type: event.type,
        level: event.level,
        message: event.message || event.exception?.values?.[0]?.value,
        fingerprint: event.fingerprint,
      });

      return event;
    },
    // ignoreErrors: [
    //   'ECONNRESET',
    //   'ENOTFOUND',
    //   'ECONNREFUSED',
    //   'ETIMEDOUT',
    //   'EPIPE',
    //   // Erreurs Discord/OAuth temporaires
    //   'DiscordAPIError',
    //   // Erreurs de validation Joi/class-validator communes
    //   'ValidationError',
    // ],
    // Intégrations spécifiques
    integrations: [
      // Prisma
      Sentry.prismaIntegration(),
    ],
  });
}
