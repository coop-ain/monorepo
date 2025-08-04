import { AuthGuard } from '@nestjs/passport';
import { LoginWithDiscordUseCase } from '../../../application/use-cases/login-with-discord.use-case';
import {
  BadRequestException,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../../../shared/infrastructure/http/decorators/public.decorator';
import { AUTH_CONFIG } from '../../../../../shared/config/auth.config';
import { Request, Response } from 'express';
import { DiscordUserDto } from '../../../application/dtos/discord-user.dto';
import { TokensDto } from '../../../application/dtos/tokens.dto';
import { StayConnectedUseCase } from '../../../application/use-cases/stay-connected.use-case';
import { LogoutUseCase } from '../../../application/use-cases/logout.use-case';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginWithDiscordUseCase: LoginWithDiscordUseCase,
    private readonly stayConnectedUseCase: StayConnectedUseCase,
    private readonly logoutUseCase: LogoutUseCase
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

    return res.json({
      success: true,
      message: 'Discord authentication successful!',
      user: {
        id: req.user.discordId,
        username: req.user.username,
        globalName: req.user.globalName,
        email: req.user.email,
        avatar: req.user.avatar,
      },
      tokens: {
        accessToken: req.cookies['access_token'],
        refreshToken: req.cookies['refresh_token'],
      },
      cookies: 'Check your browser cookies !',
    });
  }

  @Public()
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiBody({ type: Request })
  @ApiResponse({ status: HttpStatus.OK })
  @Post('refresh')
  async refreshToken(
    @Req()
    request: Request,
    @Res({ passthrough: true }) response: Response
  ) {
    const refreshToken = request.cookies['refreshToken'];
    if (!refreshToken) throw new BadRequestException('No refresh token found');
    const tokens = await this.stayConnectedUseCase.execute(refreshToken);
    this.setAuthCookies(response, tokens);
    return response.json({
      success: true,
      message: 'Refresh successful!',
      tokens: {
        accessToken: request.cookies['access_token'],
        refreshToken: request.cookies['refresh_token'],
      },
      cookies: 'Check your browser cookies !',
    });
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: HttpStatus.OK, description: 'User logged out successfully' })
  @ApiOperation({ summary: 'Logout user and clear tokens' })
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response // ✅ passthrough permet de retourner JSON
  ): Promise<{ message: string }> {
    const refreshToken = request.cookies['refreshToken'];
    if (refreshToken) {
      try {
        await this.logoutUseCase.execute(refreshToken);
      } catch (error) {
        console.warn('Failed to invalidate refresh token:', error.message);
      }
    }
    response.clearCookie('accessToken');
    response.clearCookie('refreshToken');
    return { message: 'Logged out successfully' };
  }

  private setAuthCookies(res: Response, tokenPair: TokensDto): void {
    res.cookie(AUTH_CONFIG.ACCESS_COOKIE_NAME, tokenPair.accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: AUTH_CONFIG.ACCESS_COOKIE_MAX_AGE,
      path: '/',
    });

    res.cookie(AUTH_CONFIG.REFRESH_COOKIE_NAME, tokenPair.refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: AUTH_CONFIG.REFRESH_COOKIE_MAX_AGE,
      path: '/auth/refresh', // Limiter l'accès à l'endpoint de refresh
    });
  }
}
