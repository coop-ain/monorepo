import { AuthGuard } from '@nestjs/passport';
import { LoginWithDiscordUseCase } from '../../../application/use-cases/login-with-discord.use-case';
import { Controller, Get, HttpCode, HttpStatus, Req, Res, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../../../shared/infrastructure/http/decorators/public.decorator';
import { AUTH_CONFIG } from '../../../../../shared/config/auth.config';
import { Request, Response } from 'express';
import { DiscordUserDto } from '../../../application/dtos/discord-user.dto';
import { TokensDto } from '../../../application/dtos/tokens.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly loginWithDiscordUseCase: LoginWithDiscordUseCase) {}

  @Get('discord')
  @Public()
  @UseGuards(AuthGuard('discord'))
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Initiate Discord login' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Redirects to Discord OAuth',
  })
  loginWithDiscord() {
    // Handled by Discord Stratetgy (Guard)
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
    const result = await this.loginWithDiscordUseCase.execute(req.user);
    this.setAuthCookies(res, result);

    return res.json({
      success: true,
      message: 'Discord authentication successful!',
      user: {
        id: req.user.discordId,
        username: req.user.username,
        email: req.user.email,
        avatar: req.user.avatar,
      },
      tokens: {
        accessToken: req.cookies['access_token'],
        refreshToken: req.cookies['refresh_token'],
      },
      cookies: 'Check your browser cookies for refresh_token!',
    });
  }

  // @Public()
  // @UseGuards(OptionalJwtCookieGuard)
  // @ApiOperation({ summary: 'Refresh access token' })
  // @ApiBody({ type: Request })
  // @ApiResponse({ status: HttpStatus.OK, type: User })
  // @Post('refresh')
  // async refreshToken(
  //   @Req()
  //   request: Request & {
  //     cookies: Record<string, string>;
  //     user?: JwtPayload;
  //   },
  //   @Res({ passthrough: true }) response: Response
  // ): Promise<User> {
  //   const refreshToken = request.cookies['refreshToken'];
  //   if (!refreshToken) throw new BadRequestException('Refresh token cookie missing');
  //   const result = await this.authService.refresh(refreshToken);
  //   response.clearCookie('accessToken');
  //   response.clearCookie('refreshToken');
  //   response.cookie('accessToken', result.accessToken, {
  //     httpOnly: true,
  //     secure: true,
  //     sameSite: 'none',
  //     maxAge: 15 * 60 * 1000,
  //   });
  //
  //   response.cookie('refreshToken', result.refreshToken, {
  //     httpOnly: true,
  //     secure: true,
  //     sameSite: 'none',
  //     maxAge: 7 * 24 * 60 * 60 * 1000,
  //   });
  //
  //   return result.user;
  // }

  // @Post('logout')
  // @ApiResponse({ status: HttpStatus.OK })
  // @ApiOperation({ summary: 'Logout user' })
  // async logout(@Res() response: Response) {
  //   response.clearCookie('accessToken');
  //   response.clearCookie('refreshToken');
  //   return response.status(HttpStatus.OK).send();
  // }

  private setAuthCookies(res: Response, tokenPair: TokensDto) {
    // Cookie pour l'access token (optionnel, peut être géré côté client)
    res.cookie(AUTH_CONFIG.ACCESS_COOKIE_NAME, tokenPair.accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: AUTH_CONFIG.ACCESS_COOKIE_MAX_AGE,
      path: '/',
    });

    // Cookie pour le refresh token (OBLIGATOIRE côté serveur)
    res.cookie(AUTH_CONFIG.REFRESH_COOKIE_NAME, tokenPair.refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: AUTH_CONFIG.REFRESH_COOKIE_MAX_AGE,
      path: '/auth/refresh', // Limiter l'accès à l'endpoint de refresh
    });
  }
}
