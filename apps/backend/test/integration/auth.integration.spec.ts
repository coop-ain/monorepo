import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../src/app/app.module';
import { RedisConfigurationService } from '../../src/shared/infrastructure/database/redis/redis.configuration.service';
import { JwtService } from '@nestjs/jwt';
import { IUserRepository } from '../../src/modules/user/domain/ports/user.repository.interface';
import { DiscordUserDto } from '../../src/modules/auth/application/dtos/discord-user.dto';

describe('Auth Integration', () => {
  let app: INestApplication;
  let redisService: RedisConfigurationService;
  let jwtService: JwtService;
  let userRepository: IUserRepository;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    redisService = moduleFixture.get<RedisConfigurationService>(RedisConfigurationService);
    jwtService = moduleFixture.get<JwtService>(JwtService);
    userRepository = moduleFixture.get<IUserRepository>('USER_REPOSITORY');

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    // Nettoyer avec TES méthodes
    // await userRepository.deleteTestUsers(); // Si tu as ça
    // await redisService.flushAll();
  });

  describe('/auth/refresh (POST)', () => {
    it('should refresh token successfully', async () => {
      const discordUser: DiscordUserDto = {
        discordId: 'test-discord-123',
        username: 'testuser',
        globalName: 'global',
        discriminator: '0',
        avatar: 'avatar',
        email: 'test@example.com',
      };
      // 1. Créer un user avec TON repository
      const user = await userRepository.create(discordUser);

      // 2. Créer un VRAI JWT refresh token
      const realRefreshToken = jwtService.sign(
        {
          sub: user.id,
          username: user.username,
          email: user.email,
        },
        {
          secret: process.env.JWT_REFRESH_SECRET || 'test-refresh-secret',
          expiresIn: '7d',
        }
      );

      // 3. Stocker le token dans Redis avec TA méthode
      await redisService.set(`refresh:${realRefreshToken}`, user.id, 604800);

      // 4. Tester l'endpoint
      const response = await request(app.getHttpServer())
        .post('/auth/refresh')
        .set('Cookie', [`refreshToken=${realRefreshToken}`])
        .expect(200);

      expect(response.body).toHaveProperty('accessToken');

      // 5. Vérifier que l'ancien token est supprimé
      const deletedToken = await redisService.get(`refresh:${realRefreshToken}`);
      expect(deletedToken).toBeNull();

      // 6. Nettoyer le user créé
      await userRepository.delete(user.id);
    });
  });
});
