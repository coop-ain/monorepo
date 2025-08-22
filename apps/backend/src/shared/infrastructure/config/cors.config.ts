export function getCorsOrigins(): string[] {
  const allowedOrigins = [];

  if (process.env.NODE_ENV === 'development') {
    allowedOrigins.push('http://localhost:4200'); // FRONTEND DEV
  } else if (process.env.NODE_ENV === 'test') {
    allowedOrigins.push('http://localhost:4444'); // FRONTEND TEST
  } else if (process.env.NODE_ENV === 'production') {
    allowedOrigins.push(
      'https://app-7ddf04af-2de4-494c-99fb-183f33394e67.cleverapps.io', // PRODUCTION
      'https://coopain.sirika.me' // PRODUCTION ALIAS
    );
  }

  return allowedOrigins;
}

export const corsConfig = {
  origin: getCorsOrigins(),
  credentials: true,
};
