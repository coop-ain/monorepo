import { Component, computed, effect, inject } from '@angular/core';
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

  public constructor() {
    effect(() => {
      const bookmarks = this.bookmarks();
      if (bookmarks.data.length > 0) {
        this.libraryWs.initializeWithBookmarks(bookmarks.data);
      }
    });
  }

  public getBadgeData(gameId: string) {
    return computed(() => {
      const count = this.libraryWs.getJoinableCount(gameId);
      return {
        value: count,
        title: this.utils.translate('library.joinableAnnoucementBadge', {
          count: count.toString(),
        }),
      };
    });
  }
}
