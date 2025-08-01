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

  async onModuleInit(): Promise<void> {
    await this.connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.disconnect();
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
    return typeof result === 'string' ? result : null;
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

  async expire(key: string, expireSeconds: number): Promise<void> {
    await this.connect();
    await this.client.expire(key, expireSeconds);
  }

  async delete(key: string): Promise<boolean> {
    await this.connect();
    const result = await this.client.del(key);
    return result === 1;
  }

  /**
   * Ajoute une valeur à un Set Redis
   */
  async addToSet(key: string, value: string): Promise<void> {
    await this.connect();
    await this.client.sAdd(key, value);
  }

  /**
   * Récupère tous les membres d'un Set Redis
   */
  async getSet(key: string): Promise<string[]> {
    await this.connect();
    const result = await this.client.sMembers(key);
    return Array.isArray(result) ? result : [];
  }

  /**
   * Supprime une valeur d'un Set Redis
   */
  async removeFromSet(key: string, value: string): Promise<void> {
    await this.connect();
    await this.client.sRem(key, value);
  }

  /**
   * Vérifie si une valeur existe dans un Set Redis
   */
  async isInSet(key: string, value: string): Promise<boolean> {
    await this.connect();
    const result = await this.client.sIsMember(key, value);
    return Boolean(result);
  }

  /**
   * Compte le nombre d'éléments dans un Set Redis
   */
  async getSetSize(key: string): Promise<number> {
    await this.connect();
    const result = await this.client.sCard(key);
    return Number(result) || 0;
  }

  private createRedisClient(config: RedisConfig): RedisClientType {
    const authPart = config.password ? `:${config.password}@` : '';
    const host = config.host || 'localhost';
    const port = config.port || 6379;
    const url = config.url || `redis://${authPart}${host}:${port}`;

    const baseOptions = { url };
    let client: RedisClientType;
    if (config.tls) {
      return createClient({
        ...baseOptions,
        socket: {
          tls: true,
          rejectUnauthorized: false,
        } as TLSSocketOptions,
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
}
