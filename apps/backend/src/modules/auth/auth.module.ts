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

@Module({
  imports: [PassportModule, JwtModule.register({}), UserModule],
  controllers: [AuthController],
  providers: [
    LoginWithDiscordUseCase,
    LogoutUseCase,
    StayConnectedUseCase,
    DiscordStrategy,
    JwtStrategy,
    JwtTokenService,
  ],
})
export class AuthModule {}
