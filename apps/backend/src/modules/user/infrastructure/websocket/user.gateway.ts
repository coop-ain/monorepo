import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { OnEvent } from '@nestjs/event-emitter';
import { GetMyLibraryUseCase } from '../../application/use-cases/get-my-library.use-case';
import { Logger } from '@nestjs/common';

@WebSocketGateway()
export class UserGateway {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(UserGateway.name);
  private readonly userSockets = new Map<string, Set<string>>();

  constructor(private readonly getMyLibraryUseCase: GetMyLibraryUseCase) {}

  /**
   * When a user connects, we join him to his library rooms
   * @param event
   */
  @OnEvent('user.connected')
  async handleUserConnected(event: { userId: string; socketId: string }): Promise<void> {
    this.logger.log(`User connected: ${event.userId}`);
    this.addUserSocket(event.userId, event.socketId);
    const userLibrary = await this.getMyLibraryUseCase.execute(event.userId, {
      limit: 50,
      offset: 0,
    });
    const socket = this.server.sockets.sockets.get(event.socketId);

    if (socket) {
      for (const game of userLibrary.data) {
        this.logger.log(`Joining library_${game.id} for user ${event.userId}`);
        await socket.join(`library_${game.id}`);
      }
    }
  }

  @OnEvent('user.library.game_added')
  async handleGameAdded(event: { userId: string; gameId: string }): Promise<void> {
    const userSockets = this.findUserSockets(event.userId);
    this.logger.log(`Adding library_${event.gameId} for user ${event.userId}`);
    for (const socket of userSockets) {
      await socket.join(`library_${event.gameId}`);
    }
  }

  @OnEvent('user.library.game_removed')
  async handleGameRemoved(event: { userId: string; gameId: string }): Promise<void> {
    const userSockets = this.findUserSockets(event.userId);
    this.logger.log(`Removing library_${event.gameId} for user ${event.userId}`);
    for (const socket of userSockets) {
      await socket.leave(`library_${event.gameId}`);
    }
  }

  @OnEvent('user.disconnected')
  async handleUserDisConnected(event: { userId: string; socketId: string }): Promise<void> {
    this.logger.log(`User disconnected: ${event.userId} - Removing all library rooms`);
    this.removeUserSocket(event.userId, event.socketId);
  }

  private addUserSocket(userId: string, socketId: string): void {
    if (!this.userSockets.has(userId)) {
      this.userSockets.set(userId, new Set());
    }
    this.userSockets.get(userId)?.add(socketId);
  }
  private removeUserSocket(userId: string, socketId: string): void {
    const userSockets = this.userSockets.get(userId);
    if (userSockets) {
      userSockets.delete(socketId);
      if (userSockets.size === 0) {
        this.userSockets.delete(userId);
      }
    }
  }
  private findUserSockets(userId: string): Socket[] {
    if (!userId) return [];
    const userSockets = this.userSockets.get(userId);
    if (!userSockets) return [];
    return Array.from(userSockets).map(socketId => this.server.sockets.sockets.get(socketId));
  }
}
