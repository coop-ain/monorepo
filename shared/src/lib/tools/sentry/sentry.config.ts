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
    debug: false,
    beforeSend: createSentryBeforeSend(config.component) as unknown as (
      event: Sentry.ErrorEvent,
      hint: Sentry.EventHint
    ) => Sentry.ErrorEvent | PromiseLike<Sentry.ErrorEvent | null> | null,
    // Erreurs à ignorer (communes)
    ignoreErrors: [
      // Erreurs réseau courantes (non critiques)
      'Network Error',
      'Failed to fetch',
      'NetworkError',
      'fetch',
      'XMLHttpRequest',
      'ECONNRESET',
      'ENOTFOUND',
      'ECONNREFUSED',
      'ETIMEDOUT',
      'EPIPE',

      // Erreurs de validation communes
      'ValidationError',

      // Erreurs de navigation/chargement côté client
      'Script error',
      'Non-Error promise rejection captured',
      'Loading chunk',
      'ChunkLoadError',
      'Loading CSS chunk',

      // Erreurs d'extensions navigateur
      'top.GLOBALS',
      'originalCreateNotification',
      'canvas.contentDocument',
      'MyApp_RemoveAllHighlights',
      'atomicFindClose',

      // Erreurs côté utilisateur (Angular)
      'ExpressionChangedAfterItHasBeenCheckedError',
      'NG0100', // Expression changed after checked
      'NG0200', // Circular dependency

      // Erreurs de session/auth non critiques
      'jwt expired',
      'Token has expired',
      'Session not found',

      // Erreurs de compatibilité navigateur
      'ResizeObserver loop limit exceeded',
      'IntersectionObserver',
      'MutationObserver',

      // Erreurs HTTP courantes non critiques
      'Request failed with status code 404', // Not Found
      'Request failed with status code 429', // Rate limiting

      // Spécifique gaming/IGDB
      'Game not found',
      'Invalid game ID',
    ],
  };
};
