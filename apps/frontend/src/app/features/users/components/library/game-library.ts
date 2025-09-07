import { Component, computed, effect, inject, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { UserStore } from '../../stores/user.store';
import { LanguageService } from '../../../../core/services/language.service';
import { UtilsService } from '../../../../core/services/utils.service';
import { LibraryWebsocketService } from '../../services/websocket/library-websocket.service';
import { Badge } from 'primeng/badge';
import { Tooltip } from 'primeng/tooltip';

@Component({
  selector: 'app-game-library',
  imports: [CommonModule, TranslatePipe, Badge, Tooltip],
  templateUrl: './game-library.html',
  styleUrl: './game-library.scss',
})
export class GameLibrary {
  protected readonly languageService = inject(LanguageService);
  protected readonly utils = inject(UtilsService);
  private readonly userStore = inject(UserStore);
  public bookmarks = computed(() => this.userStore.library());
  public isLoading = computed(() => this.userStore.isLibraryLoading());
  private readonly libraryWs = inject(LibraryWebsocketService);

  private readonly badgeDataCache = new Map<string, Signal<{ value: number; title: string }>>();

  public constructor() {
    effect(() => this.initializeBookmarks());
  }

  public getBadgeData(gameId: string) {
    if (!this.badgeDataCache.has(gameId)) {
      const badgeSignal = computed(() => {
        const count = this.libraryWs.getJoinableCount(gameId);
        return {
          value: count,
          title: this.utils.translate('library.joinableAnnouncementBadge', {
            count: count.toString(),
          }),
        };
      });

      this.badgeDataCache.set(gameId, badgeSignal);
    }

    return this.badgeDataCache.get(gameId);
  }

  protected initializeBookmarks() {
    const bookmarks = this.bookmarks();
    if (bookmarks.data.length > 0) {
      this.libraryWs.initializeWithBookmarks(bookmarks.data);
    }
  }
}
