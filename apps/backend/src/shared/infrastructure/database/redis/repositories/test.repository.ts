import { Injectable, Logger } from '@nestjs/common';
import { RedisConfigurationService } from '../redis.configuration.service';
import { ITestRepository } from '../../../../../modules/user/domain/ports/test.repository.interface';

export const REDIS_TEST_REPOSITORY = Symbol('REDIS_TEST_REPOSITORY');

@Injectable()
export class RedisTestRepository implements ITestRepository {
  private readonly logger = new Logger(RedisTestRepository.name);

  constructor(private readonly redisService: RedisConfigurationService) {}

  async setCode(code: string, isExisting = false): Promise<boolean> {
    try {
      let expirationSeconds = 2 * 24 * 60 * 60;
      if (isExisting) expirationSeconds = 7 * 24 * 60 * 60;
      await this.redisService.set(`code:${code}`, 'created', expirationSeconds);
      return true;
    } catch (error) {
      this.logger.error(`Erreur lors de la réservation du code ${code}:`, error);
      return false;
    }
  }

  async isCodeExisting(code: string): Promise<boolean> {
    try {
      return await this.redisService.exists(`code:${code}`);
    } catch (error) {
      this.logger.error(`Erreur lors de la vérification du code ${code}:`, error);
      return true; // En cas d'erreur, considérer que le code est réservé par précaution
    }
  }
}
