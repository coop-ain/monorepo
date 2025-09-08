import { inject, Injectable, signal } from '@angular/core';
import { WebSocketService } from '../../../../core/services/websocket/websocket.service';

@Injectable({ providedIn: 'root' })
export class LibraryWebsocketService {
  private readonly webSocketService = inject(WebSocketService);
  private readonly _joinableCounts = signal<Map<string, number>>(new Map());

  public constructor() {
    this.setupEventListeners();
  }

  public initializeWithBookmarks(bookmarks: Array<{ id: string; nbActiveAnnouncements?: number }>) {
    const initialCounts = new Map<string, number>();
    for (const bookmark of bookmarks) {
      initialCounts.set(bookmark.id, bookmark.nbActiveAnnouncements ?? 0);
    }
    this._joinableCounts.set(initialCounts);
  }

  public getJoinableCount(gameId: string): number {
    return this._joinableCounts().get(gameId) ?? 0;
  }

  private setupEventListeners(): void {
    const socket = this.webSocketService.getSocket();
    socket.on('game_joinable_announcement_count', (data: { gameId: string; count: number }) => {
      this._joinableCounts.update(map => {
        map.set(data.gameId, data.count);
        return new Map(map);
      });
    });
  }
}
