import { createClient, RedisClientType } from 'redis';
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { getRedisConfig, RedisConfig } from './redis.config';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RedisConfigurationService implements OnModuleInit, OnModuleDestroy {
  private readonly client: RedisClientType;
  private isConnected = false;
  private readonly logger = new Logger(RedisConfigurationService.name);

  constructor(private readonly configService: ConfigService) {
    const config: RedisConfig = getRedisConfig(configService);
    this.client = this.createRedisClient(config);
  }

  async onModuleInit() {
    await this.connect();
  }

  async onModuleDestroy() {
    await this.disconnect();
  }

  private createRedisClient(config: RedisConfig): RedisClientType {
    const url =
      config.url ||
      `redis://${config.password ? `:${config.password}@` : ''}${config.host || 'localhost'}:${
        config.port || 6379
      }`;

    const baseOptions = { url };
    let client: RedisClientType;
    if (config.tls) {
      return createClient({
        ...baseOptions,
        socket: {
          tls: true,
          rejectUnauthorized: false,
        } as any,
      });
    } else {
      client = createClient(baseOptions);
    }

    client.on('error', err => {
      this.logger.error('Erreur Redis:', err);
    });

    client.on('connect', () => {
      this.isConnected = true;
      this.logger.debug('Connexion Redis établie');
    });

    client.on('disconnect', () => {
      this.isConnected = false;
      this.logger.debug('Connexion Redis perdue');
    });

    return client;
  }

  async connect(): Promise<void> {
    if (!this.isConnected) {
      await this.client.connect();
    }
  }

  async disconnect(): Promise<void> {
    if (this.isConnected) {
      await this.client.quit();
      this.isConnected = false;
    }
  }

  getClient(): RedisClientType {
    return this.client;
  }

  /**
   * Définit une valeur dans Redis avec une expiration optionnelle
   */
  async set(key: string, value: string, expireSeconds?: number): Promise<void> {
    await this.connect();
    if (expireSeconds) {
      await this.client.set(key, value, { EX: expireSeconds });
    } else {
      await this.client.set(key, value);
    }
  }

  async get(key: string): Promise<string | null> {
    await this.connect();
    const result = await this.client.get(key);
    if (result === null) return null;
    return typeof result === 'string' ? result : result.toString();
  }

  /**
   * Vérifie si une clé existe dans Redis
   */
  async exists(key: string): Promise<boolean> {
    await this.connect();
    const result = await this.client.exists(key);
    this.logger.debug(`Key ${key} ${result === 1 ? 'already exists' : 'is available'}`);
    return result === 1;
  }

  async delete(key: string): Promise<boolean> {
    await this.connect();
    const result = await this.client.del(key);
    return result === 1;
  }
}
