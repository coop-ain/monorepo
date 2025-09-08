import { BaseWebSocketService } from '../../../../core/services/websocket/base-websocket.service';
import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LibraryWebsocketService extends BaseWebSocketService {
  private readonly _joinableCounts = signal<Map<string, number>>(new Map());

  public constructor() {
    super('game-library');
    this.connect();
    this.setupEventListeners();
  }

  public initializeWithBookmarks(bookmarks: Array<{ id: string; nbActiveAnnouncements?: number }>) {
    const initialCounts = new Map<string, number>();

    for (const bookmark of bookmarks) {
      initialCounts.set(bookmark.id, bookmark.nbActiveAnnouncements ?? 0);
    }

    this._joinableCounts.set(initialCounts);
  }

  private setupEventListeners() {
    this.socket.on(
      'game_joinable_announcement_count',
      (data: { gameId: string; count: number }) => {
        this._joinableCounts.update(map => {
          map.set(data.gameId, data.count);
          return new Map(map);
        });
      }
    );
  }

  public getJoinableCount(gameId: string): number {
    return this._joinableCounts().get(gameId) ?? 0;
  }
}
