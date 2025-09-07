import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { Logger } from '@nestjs/common';
import { SocketWithUser } from '../../../../shared/infrastructure/websocket/guards/ws-optional-jwt-guard';
import { HandleUserConnectionUseCase } from '../../application/use-cases/handle-user-connection.use-case';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import { IOnlineUsersCount } from '@shared/src/lib/domain/modules/auth/online-users-count.interface';
import { WsAuthService } from '../../../../shared/infrastructure/websocket/services/ws-auth.service';
import { WsAuth } from '../../../../shared/infrastructure/websocket/decorators/ws-auth.decorator';
import { corsConfig } from '../../../../shared/infrastructure/config/cors.config';

@WebSocketGateway({
  transports: ['websocket', 'polling'],
  cors: corsConfig,
})
export class AuthGateway implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(AuthGateway.name);

  constructor(
    private readonly handleUserConnectionUseCase: HandleUserConnectionUseCase,
    private readonly wsAuthService: WsAuthService,
    private readonly eventEmitter: EventEmitter2
  ) {
    console.log('🔌 AuthGateway constructor called');
    this.logger.log('AuthGateway initialized');
  }

  afterInit(_server: Server): void {
    console.log('🚀 WebSocket server initialized on namespace /auth');
    this.logger.log('WebSocket server ready');
  }

  @WsAuth()
  async handleConnection(client: SocketWithUser): Promise<void> {
    const isAuthenticated = !!client.user;
    client.isAuthenticated = isAuthenticated;

    if (isAuthenticated) {
      await client.join('authenticated_users');
      this.logger.debug(`🟢 Player connected: ${client.user?.sub}`);
      //On émet la connexion de l'utilisateur pour les autres modules
      this.eventEmitter.emit('user.connected', {
        userId: client.user.sub,
        socketId: client.id,
      });
    } else {
      await client.join('anonymous_visitors');
      this.logger.debug('🟢 Visitor connected');
    }

    await this.handleUserConnectionUseCase.execute();
  }

  @WsAuth()
  async handleDisconnect(client: SocketWithUser): Promise<void> {
    this.logger.debug(
      client.isAuthenticated ? '🔴 Player disconnected' : '🔴 Visitor disconnected'
    );
    await this.handleUserConnectionUseCase.execute();
    this.eventEmitter.emit('user.disconnected', {
      userId: client.user.sub,
      socketId: client.id,
    });
  }

  @OnEvent('auth.user.count.updated')
  handleUserStatsUpdated(onlineUsersCount: IOnlineUsersCount): void {
    this.server.emit('users_count_updated', onlineUsersCount);
  }
}
