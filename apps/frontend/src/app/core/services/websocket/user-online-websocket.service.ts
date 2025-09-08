import { WebSocketService } from './websocket.service';
import { inject, Injectable, signal } from '@angular/core';
import { IOnlineUsersCount } from '@shared/src/lib/domain/modules/auth/online-users-count.interface';

@Injectable({ providedIn: 'root' })
export class UserOnlineWebsocketService {
  private readonly webSocketService = inject(WebSocketService);
  private readonly _userStats = signal<IOnlineUsersCount>({
    players: 0,
    visitors: 0,
    total: 0,
  });
  public readonly userStats = this._userStats.asReadonly();

  public constructor() {
    this.setupEventListeners();
  }

  public forceReconnect() {
    this.webSocketService.forceReconnect();
  }

  private setupEventListeners(): void {
    const socket = this.webSocketService.getSocket();
    socket.on('users_count_updated', (stats: IOnlineUsersCount) => {
      this._userStats.set(stats);
    });
  }
}
