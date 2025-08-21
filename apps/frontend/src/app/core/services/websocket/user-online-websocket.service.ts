import { Injectable, signal } from '@angular/core';
import { BaseWebSocketService } from './base-websocket.service';
import { IOnlineUsersCount } from '@shared/src/lib/domain/modules/auth/online-users-count.interface';

@Injectable({ providedIn: 'root' })
export class UserOnlineWebsocketService extends BaseWebSocketService {
  private readonly _userStats = signal<IOnlineUsersCount>({
    players: 0,
    visitors: 0,
    total: 0,
  });

  public readonly userStats = this._userStats.asReadonly();

  public constructor() {
    // super('/auth');
    super('');
    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    this.socket.on('users_count_updated', (stats: IOnlineUsersCount) => {
      this._userStats.set(stats);
    });
    this.socket.on('connect_error', error => {
      console.error('WebSocket connection error:', error);
    });
  }

  //When user logout or refresh token, we need to force the socket to reconnect (nothing better found for now)
  public forceReconnect(): void {
    if (!this.socket.connected) return;
    this.socket.disconnect();
    setTimeout(() => {
      this.socket.connect();
    }, 100);
  }
}
