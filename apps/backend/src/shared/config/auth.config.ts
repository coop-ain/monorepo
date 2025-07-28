export const AUTH_CONFIG = {
  ACCESS_TOKEN_EXPIRY: '1h',
  ACCESS_TOKEN_TTL_SECONDS: 60 * 60, // 1 heure en secondes
  REFRESH_TOKEN_EXPIRY: '7d',
  REFRESH_TOKEN_TTL_SECONDS: 7 * 24 * 60 * 60, // 7 jours

  ACCESS_COOKIE_NAME: 'access_token',
  ACCESS_COOKIE_MAX_AGE: 15 * 60 * 1000, // 15 minutes
  REFRESH_COOKIE_NAME: 'refresh_token',
  REFRESH_COOKIE_MAX_AGE: 7 * 24 * 60 * 60 * 1000, // 7 jours
} as const;
