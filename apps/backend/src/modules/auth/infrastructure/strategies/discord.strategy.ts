import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { Strategy, StrategyOptions } from 'passport-discord';
import { ConfigService } from '@nestjs/config';
import { DiscordUserDto } from '../../application/dtos/discord-user.dto';

export type DiscordResponseUser = {
  id: string;
  username: string;
  global_name: string;
  discriminator: string;
  email: string;
  avatar: string;
};

@Injectable()
export class DiscordStrategy extends PassportStrategy(Strategy, 'discord') {
  constructor(private readonly configService: ConfigService) {
    console.log('🔥🔥🔥 DiscordStrategy CONSTRUCTOR CALLED 🔥🔥🔥');
    //Redirection vers l'url Discord pour que l'utilisateur se connecte
    const options: StrategyOptions = {
      clientID: configService.get<string>('DISCORD_CLIENT_ID'),
      clientSecret: configService.get<string>('DISCORD_CLIENT_SECRET'),
      callbackURL: configService.get<string>('DISCORD_CALLBACK_URL'),
      scope: ['identify', 'email'],
    };
    super(options);
  }

  async validate(
    discordAccessToken: string, // Token Discord pour appeler l'API Discord (caché par Discord-Passport)
    discordRefreshToken: string, // Token Discord pour renouveler l'accessToken Discord (caché par Discord-Passport)
    profile: any // Profil utilisateur Discord
  ): Promise<DiscordUserDto> {
    console.log('Discord profile:', profile);
    return {
      discordId: profile.id,
      username: profile.username,
      globalName: profile.global_name,
      discriminator: profile.discriminator,
      avatar: profile.avatar,
      email: profile.email,
    };
  }
}
