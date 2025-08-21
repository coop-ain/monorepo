import { AuthGuard } from '@nestjs/passport';
import { LoginWithDiscordUseCase } from '../../../application/use-cases/login-with-discord.use-case';
import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../../../shared/infrastructure/http/decorators/public.decorator';
import { AUTH_CONFIG } from '../../../../../shared/config/auth.config';
import { Request, Response } from 'express';
import { DiscordUserDto } from '../../../application/dtos/discord-user.dto';
import { TokensDto } from '../../../application/dtos/tokens.dto';
import { StayConnectedUseCase } from '../../../application/use-cases/stay-connected.use-case';
import { LogoutUseCase } from '../../../application/use-cases/logout.use-case';
import { OptionalJwtCookieGuard } from '../../../../../shared/infrastructure/http/guards/optional-jwt-cookie.guard';
import { UserDto } from '../../../../user/application/dto/user.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);
  constructor(
    private readonly loginWithDiscordUseCase: LoginWithDiscordUseCase,
    private readonly stayConnectedUseCase: StayConnectedUseCase,
    private readonly logoutUseCase: LogoutUseCase,
    private readonly configService: ConfigService
  ) {}

  @Get('discord')
  @Public()
  @UseGuards(AuthGuard('discord'))
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Initiate Discord login' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Redirects to Discord OAuth',
  })
  loginWithDiscord(): void {
    // Handled by Discord Strategy (Guard)
  }

  @Get('discord/callback')
  @Public()
  @UseGuards(AuthGuard('discord'))
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Handle Discord redirect and set tokens' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Redirects to frontend with cookies set',
  })
  async discordCallback(@Req() req: Request & { user: DiscordUserDto }, @Res() res: Response) {
    const tokens = await this.loginWithDiscordUseCase.execute(req.user);
    this.setAuthCookies(res, tokens);
    const frontUrl = this.configService.get<string>('FRONTEND_APP_URL');
    const redirectUrl = `${frontUrl}/discord-callback`;
    return res.redirect(redirectUrl);
  }

  @Public()
  @UseGuards(OptionalJwtCookieGuard)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiBody({ type: Request })
  @ApiResponse({ status: HttpStatus.OK })
  @Post('refresh')
  async refreshToken(
    @Req()
    request: Request,
    @Res({ passthrough: true }) response: Response
  ): Promise<UserDto> {
    const refreshToken = request.cookies[AUTH_CONFIG.REFRESH_COOKIE_NAME];
    if (!refreshToken) throw new UnauthorizedException('No refresh token provided');
    try {
      const result = await this.stayConnectedUseCase.execute(refreshToken);
      this.setAuthCookies(response, result.tokens);
      return result.user;
    } catch (error) {
      this.logger.error('Failed to refresh token:', error);
      response.clearCookie(AUTH_CONFIG.ACCESS_COOKIE_NAME, {
        domain: this.configService.get<string>('DOMAIN'),
      });
      response.clearCookie(AUTH_CONFIG.REFRESH_COOKIE_NAME, {
        domain: this.configService.get<string>('DOMAIN'),
      });
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: HttpStatus.OK, description: 'User logged out successfully' })
  @ApiOperation({ summary: 'Logout user and clear tokens' })
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response //passthrough permet de retourner JSON
  ): Promise<{ message: string }> {
    const refreshToken = request.cookies[AUTH_CONFIG.REFRESH_COOKIE_NAME];
    if (refreshToken) {
      try {
        await this.logoutUseCase.execute(refreshToken);
      } catch (error) {
        this.logger.error('Failed to invalidate refresh token:', error.message);
      }
    }
    response.clearCookie(AUTH_CONFIG.ACCESS_COOKIE_NAME, {
      domain: this.configService.get<string>('DOMAIN'),
    });
    response.clearCookie(AUTH_CONFIG.REFRESH_COOKIE_NAME, {
      domain: this.configService.get<string>('DOMAIN'),
    });
    return { message: 'Logged out successfully' };
  }

  private setAuthCookies(res: Response, tokenPair: TokensDto): void {
    res.cookie(AUTH_CONFIG.ACCESS_COOKIE_NAME, tokenPair.accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/',
      maxAge: AUTH_CONFIG.ACCESS_COOKIE_MAX_AGE,
      domain: this.configService.get<string>('DOMAIN'),
    });

    res.cookie(AUTH_CONFIG.REFRESH_COOKIE_NAME, tokenPair.refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/',
      maxAge: AUTH_CONFIG.REFRESH_COOKIE_MAX_AGE,
      domain: this.configService.get<string>('DOMAIN'),
    });
  }
}
