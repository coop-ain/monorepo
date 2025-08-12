import { Controller, ForbiddenException, Get, HttpCode, HttpStatus, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../../../shared/infrastructure/http/decorators/public.decorator';
import { Response } from 'express';
import { DiscordUserDto } from '../../../application/dtos/discord-user.dto';
import { LoginWithDiscordUseCase } from '../../../application/use-cases/login-with-discord.use-case';
import { TokensDto } from '../../../application/dtos/tokens.dto';
import { AUTH_CONFIG } from '../../../../../shared/config/auth.config';

@ApiTags('E2E Auth')
@Controller('auth/e2e')
export class E2EAuthController {
  constructor(
    private readonly loginWithDiscordUseCase: LoginWithDiscordUseCase,
    private readonly configService: ConfigService
  ) {}

  @Get('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'E2E Test login - bypass Discord OAuth' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Redirects to frontend with test user cookies set',
  })
  async testLogin(@Res() res: Response) {
    if (process.env.NODE_ENV !== 'test') {
      throw new ForbiddenException('E2E endpoints only available in test environment');
    }

    const mockDiscordUser: DiscordUserDto = {
      discordId: 'test-discord-123456',
      username: 'TestUser',
      globalName: 'Test User E2E',
      discriminator: '0001',
      avatar: 'test_avatar_hash',
      email: 'testuser@e2e.local',
    };

    const tokens: TokensDto = await this.loginWithDiscordUseCase.execute(mockDiscordUser);

    this.setAuthCookies(res, tokens);

    const frontUrl = this.configService.get<string>('FRONTEND_APP_URL');
    const redirectUrl = `${frontUrl}/en/home`; // Redirection directe vers home pour les tests E2E

    return res.redirect(redirectUrl);
  }

  private setAuthCookies(res: Response, tokenPair: TokensDto): void {
    res.cookie(AUTH_CONFIG.ACCESS_COOKIE_NAME, tokenPair.accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: AUTH_CONFIG.ACCESS_COOKIE_MAX_AGE,
      domain: this.configService.get<string>('DOMAIN'),
    });

    res.cookie(AUTH_CONFIG.REFRESH_COOKIE_NAME, tokenPair.refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: AUTH_CONFIG.REFRESH_COOKIE_MAX_AGE,
      domain: this.configService.get<string>('DOMAIN'),
    });
  }
}
