import { Component, computed, effect, inject, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Button } from 'primeng/button';
import { TranslatePipe } from '@ngx-translate/core';
import { UserStore } from '../../stores/user.store';
import { IGameLight } from '@shared/src';
import { Tooltip } from 'primeng/tooltip';
import { AuthStore } from '../../../authentication/stores/auth.store';
import { UtilsService } from '../../../../core/services/utils.service';

@Component({
  selector: 'app-library-action-button',
  imports: [CommonModule, Button, TranslatePipe, Tooltip],
  templateUrl: './library-action-button.html',
  styleUrl: './library-action-button.scss',
})
export class LibraryActionButton {
  @Input({ required: true }) public game: IGameLight | null = null;
  @Input() public showText = false;
  public isGameAddedToLibrary = signal(false);
  protected readonly utils = inject(UtilsService);
  private readonly userStore = inject(UserStore);
  private readonly authStore = inject(AuthStore);
  public isUserConnected = computed(() => this.authStore.isAuthenticated());

  public constructor() {
    effect(() => {
      if (!this.game) return;
      this.isGameAddedToLibrary.set(this.game.isInUserLibrary ?? false);
    });
  }

  public onToggleFavorite(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (!this.game) return;

    if (!this.authStore.isAuthenticated()) {
      this.utils.showUserConnectedOnlyToast();
      return;
    }

    if (!this.isGameInLibrary()) {
      this.userStore.addGameToLibrary(this.game).then(isGameAdded => {
        this.isGameAddedToLibrary.set(isGameAdded);
      });
    } else {
      this.userStore.removeGameFromLibrary(this.game.id).then(isGameRemoved => {
        this.isGameAddedToLibrary.set(!isGameRemoved);
      });
    }
  }

  public isGameInLibrary(): boolean {
    if (!this.isUserConnected() || !this.game) return false;
    return this.isGameAddedToLibrary();
  }

  public getAddLibraryIcon(): string {
    if (this.userStore.isLibraryActionLoading()) return 'pi pi-spin pi-spinner';
    if (this.isGameInLibrary()) {
      return 'pi pi-bookmark-fill';
    } else {
      return 'pi pi-bookmark';
    }
  }
  public getLabel(): string {
    if (this.isGameInLibrary()) {
      return 'library.remove.text';
    } else {
      return 'library.add.text';
    }
  }
  public getAriaLabel(): string {
    if (this.isGameInLibrary()) {
      return 'library.remove.aria';
    } else {
      return 'library.add.aria';
    }
  }
}
