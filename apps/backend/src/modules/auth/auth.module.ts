import { Module } from '@nestjs/common';
import { LoginWithDiscordUseCase } from './application/use-cases/login-with-discord.use-case';
import { StayConnectedUseCase } from './application/use-cases/stay-connected.use-case';
import { LogoutUseCase } from './application/use-cases/logout.use-case';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { DiscordStrategy } from './infrastructure/strategies/discord.strategy';
import { JwtStrategy } from './infrastructure/strategies/jwt.strategy';
import { JwtTokenService } from './infrastructure/services/jwt-token.service';
import { UserModule } from '../user/user.module';
import { AuthController } from './infrastructure/http/controllers/auth.controller';
import { RedisModule } from '../../shared/infrastructure/database/redis/redis.module';
import { AUTH_SERVICE } from './domain/ports/auth.service.interface';
import { AuthCache } from './infrastructure/persistance/redis/repositories/auth.cache';

@Module({
  imports: [PassportModule, JwtModule.register({}), UserModule, RedisModule],
  controllers: [AuthController],
  providers: [
    {
      provide: AUTH_SERVICE,
      useExisting: JwtTokenService,
    },
    LoginWithDiscordUseCase,
    LogoutUseCase,
    StayConnectedUseCase,
    DiscordStrategy,
    JwtStrategy,
    JwtTokenService,
    AuthCache,
  ],
  exports: [AUTH_SERVICE, JwtModule, JwtTokenService],
})
export class AuthModule {}
