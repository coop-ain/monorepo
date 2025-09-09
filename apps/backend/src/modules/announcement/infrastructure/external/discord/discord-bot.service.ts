import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import {
  ChannelType,
  Client,
  GatewayIntentBits,
  Guild,
  GuildMember,
  VoiceChannel,
} from 'discord.js';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class DiscordBotService implements OnModuleInit {
  private client: Client;
  private readonly logger = new Logger(DiscordBotService.name);
  private readonly guildId: string;

  constructor(private readonly configService: ConfigService) {
    this.guildId = this.configService.get<string>('DISCORD_GUILD_ID');
  }

  async onModuleInit(): Promise<void> {
    this.client = new Client({
      intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates],
    });

    try {
      const discordBotToken = this.configService.get<string>('DISCORD_BOT_TOKEN');
      await this.client.login(discordBotToken);
      this.logger.log('🤖 Bot Discord connecté avec succès !');
    } catch (error) {
      this.logger.error('Erreur connexion bot Discord:', error);
    }
  }

  async createVoiceChannel(name: string): Promise<VoiceChannel> {
    const guild: Guild | undefined = this.client.guilds.cache.get(this.guildId);

    if (!guild) {
      throw new Error('Serveur Discord introuvable');
    }

    const channel = await guild.channels.create({
      name: name,
      type: ChannelType.GuildVoice,
    });

    this.logger.log(`Channel vocal créé: ${channel.name} (${channel.id})`);
    return channel;
  }

  async createVoiceChannelWithParticipants(
    name: string,
    ownerId: string,
    participantIds: string[]
  ): Promise<string> {
    try {
      const channel = await this.createVoiceChannel(name);
      const guild = channel.guild;

      this.logger.log(`Configuration permissions pour channel ${channel.id}`);
      this.logger.log(`Owner: ${ownerId}`);
      this.logger.log(`Participants: [${participantIds.join(', ')}]`);

      this.logger.log(`Application permission @everyone...`);
      await channel.permissionOverwrites.create(guild.roles.everyone, {
        Connect: false,
        ViewChannel: false,
      });

      const owner = await guild.members.fetch(ownerId).catch(() => null);
      if (!owner) {
        this.logger.warn(`Owner ${ownerId} not found in guild, deleting channel`);
        await channel.delete('Owner not found in guild');
        throw new Error(`Channel creation failed: Owner ${ownerId} not found in Discord server`);
      }
      this.logger.log(`Application permission owner...`);
      await channel.permissionOverwrites.create(owner, {
        ViewChannel: true,
        Connect: true,
        Speak: true,
        CreateInstantInvite: true,
      });
      this.logger.log(`Owner ${ownerId} autorisé avec permissions complètes`);

      this.logger.log(`Application permissions participants...`);
      for (const userId of participantIds) {
        if (userId !== ownerId) {
          let member: GuildMember = undefined;
          try {
            member = await guild.members.fetch(userId);
          } catch {
            this.logger.warn(`Member ${userId} not found in guild`);
          }
          if (member) {
            await channel.permissionOverwrites.create(member, {
              ViewChannel: true,
              Connect: true,
              Speak: true,
            });
            this.logger.log(`Participant ${userId} autorisé`);
          }
        }
      }
      this.logger.log(`Toutes les permissions appliquées avec succès !`);
      return channel.id;
    } catch (error) {
      this.logger.error(`ERREUR lors de la création du channel:`, error);
      throw error;
    }
  }

  async deleteVoiceChannel(channelId: string): Promise<void> {
    try {
      const guild = this.client.guilds.cache.get(this.guildId);
      const channel = guild?.channels.cache.get(channelId);

      if (channel) {
        await channel.delete();
        this.logger.log(`Channel supprimé: ${channelId}`);
      }
    } catch (error) {
      this.logger.error(`ERREUR lors de la suppression du channel ${channelId}:`, error);
    }
  }

  createChannelName(announcementId: string, announcementTitle: string): string {
    const truncatedId = announcementId.slice(0, 4);
    return `[${truncatedId}] ${announcementTitle}`;
  }
}
