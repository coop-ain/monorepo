import { Module } from '@nestjs/common';
import { LoginUseCase } from './application/use-cases/login.use-case';
import { StayConnectedUseCase } from './application/use-cases/stay-connected.use-case';
import { LogoutUseCase } from './application/use-cases/logout.use-case';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { DiscordStrategy } from './infrastructure/strategies/discord.strategy';
import { JwtStrategy } from './infrastructure/strategies/jwt.strategy';

@Module({
  imports: [PassportModule, JwtModule.register({})],
  controllers: [],
  providers: [LoginUseCase, LogoutUseCase, StayConnectedUseCase, DiscordStrategy, JwtStrategy],
})
export class AuthModule {}
