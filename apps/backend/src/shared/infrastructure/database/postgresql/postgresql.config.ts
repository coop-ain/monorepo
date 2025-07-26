import { ConfigService } from '@nestjs/config';

export interface PostgresqlConfig {
  host?: string;
  port?: number;
  user?: string;
  password?: string;
  db?: string;
  url?: string;
}

export const getPostgresqlConfig = (configService: ConfigService): PostgresqlConfig => {
  return {
    host: configService.get<string>('POSTGRES_HOST', 'localhost'),
    port: configService.get<number>('POSTGRES_PORT', 5432),
    user: configService.get<string>('POSTGRES_USER', 'postgres'),
    password: configService.get<string>('POSTGRES_PASSWORD', ''),
    db: configService.get<string>('POSTGRES_DB', 'db'),
  };
};
