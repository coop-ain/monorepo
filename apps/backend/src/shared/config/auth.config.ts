export const AUTH_CONFIG = {
  ACCESS_TOKEN_EXPIRY: '1h',
  REFRESH_TOKEN_EXPIRY: '7d',
  REFRESH_TOKEN_TTL_SECONDS: 7 * 24 * 60 * 60, // 7 jours
} as const;
