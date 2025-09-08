import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { corsConfig } from '../../../../shared/infrastructure/config/cors.config';
import { Server } from 'socket.io';
import { Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { GetJoinableAnnouncementCountUseCase } from '../../application/use-cases/get-joinable-announcement-count.use-case';

@WebSocketGateway({
  namespace: '/game-library',
  transports: ['websocket', 'polling'],
  cors: corsConfig,
})
export class AnnouncementGateway {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(AnnouncementGateway.name);

  constructor(private readonly getJoinableAnnouncementCount: GetJoinableAnnouncementCountUseCase) {
    this.logger.log('AnnouncementGateway initialized');
  }

  @OnEvent('announcement.joinable_count_changed')
  async handleJoinableCountChanged(event: { gameId: string }): Promise<void> {
    const count = await this.getJoinableAnnouncementCount.execute(event.gameId);
    this.logger.debug(`Sending new count to game ${event.gameId}: ${count}`);
    this.server.to(`library_${event.gameId}`).emit('game_joinable_announcement_count', {
      gameId: event.gameId,
      count: count,
    });
  }
}
