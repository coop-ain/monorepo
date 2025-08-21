import { Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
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

  private constructor() {
    super('/auth');
    this.setupEventListeners();
  }

  protected on<T>(event: string): Observable<T> {
    return new Observable(subscriber => {
      const handler = (data: T) => subscriber.next(data);
      this.socket.on(event, handler);

      return () => this.socket.off(event, handler);
    });
  }

  private setupEventListeners(): void {
    this.socket.on('connect', () => {
      console.log('🟢 WebSocket connected to /auth');
    });

    this.socket.on('disconnect', reason => {
      console.log('🔴 WebSocket disconnected:', reason);
    });

    this.socket.on('connect_error', error => {
      console.error('❌ WebSocket connection error:', error);
    });

    this.on<IOnlineUsersCount>('users_count_updated').subscribe(stats => {
      this._userStats.set(stats);
      console.log('📊 Stats updated:', stats);
    });
  }

  public forceReconnect(): void {
    console.log('🔄 Forcing WebSocket reconnection');
    this.socket.disconnect();
    setTimeout(() => {
      this.socket.connect();
    }, 100);
  }
}
