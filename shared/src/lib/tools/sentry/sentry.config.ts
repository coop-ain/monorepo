// eslint-disable-next-line @nx/enforce-module-boundaries
import { version } from '../../../../../package.json';
import type { Event, EventHint } from '@sentry/core';
import * as Sentry from '@sentry/core';

export interface SentryConfig {
  dsn: string;
  environment: string;
  component: 'FRONTEND' | 'BACKEND';
  production: boolean;
}

const createSentryBeforeSend = (component: 'FRONTEND' | 'BACKEND') => {
  return (event: Event, hint: EventHint): Event | null => {
    // Tags communs
    event.tags = {
      ...event.tags,
      component,
    };

    // Filtrer les données sensibles
    if (event.request?.headers) {
      delete event.request.headers['authorization'];
      delete event.request.headers['cookie'];
      delete event.request.headers['x-api-key'];

      // Masquer les mots de passe dans les URLs
      if (event.request.url) {
        event.request.url = event.request.url.replace(/(password|token|key)=[^&\s]*/gi, '$1=***');
      }
    }

    if (component === 'FRONTEND' && event.user) {
      delete event.user['email'];
      delete event.user['ip_address'];
    }

    // Supprimer les variables d'environnement du contexte
    if (component === 'BACKEND' && event.contexts?.['runtime']) {
      delete event.contexts['runtime'];
    }

    console.warn(`🚨 Sentry ${component} Event:`, {
      type: event.type,
      level: event.level,
      message: event.message || event.exception?.values?.[0]?.value,
      fingerprint: event.fingerprint,
    });

    return event;
  };
};

export const getSentryConfig = (config: SentryConfig) => {
  return {
    dsn: config.dsn,
    release: version,
    environment: config.environment,
    // Setting this option to true will send default PII data to Sentry.
    // For example, automatic IP address collection on events
    sendDefaultPii: true,
    //Taux d’échantillonnage des traces de performance => monitoring de performance
    tracesSampleRate: config.production ? 0.1 : 1,
    debug: !config.production,
    beforeSend: createSentryBeforeSend(config.component) as unknown as (
      event: Sentry.ErrorEvent,
      hint: Sentry.EventHint
    ) => Sentry.ErrorEvent | PromiseLike<Sentry.ErrorEvent | null> | null,
    // Erreurs à ignorer (communes)
    ignoreErrors: [],
    // ignoreErrors: [
    //   // Erreurs réseau temporaires
    //   'ECONNRESET',
    //   'ENOTFOUND',&
    //   'ECONNREFUSED',
    //   'ETIMEDOUT',
    //   'EPIPE',
    //   // Erreurs Discord/OAuth temporaires
    //   'DiscordAPIError',
    //   // Erreurs de validation communes
    //   'ValidationError',
    //   // Erreurs 404 normales de navigation
    //   'Non-Error promise rejection captured',
    // ],
  };
};
