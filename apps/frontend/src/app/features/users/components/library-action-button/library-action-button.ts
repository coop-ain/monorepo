import { Component, effect, inject, Input, OnChanges, signal, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Button } from 'primeng/button';
import { TranslatePipe } from '@ngx-translate/core';
import { UserStore } from '../../stores/user.store';
import { IGameLight } from '@shared/src';
import { Tooltip } from 'primeng/tooltip';
import { MessageService } from 'primeng/api';
import { AuthStore } from '../../../authentication/stores/auth.store';
import { UtilsService } from '../../../../core/services/utils.service';

@Component({
  selector: 'app-library-action-button',
  imports: [CommonModule, Button, TranslatePipe, Tooltip],
  templateUrl: './library-action-button.html',
  styleUrl: './library-action-button.scss',
})
export class LibraryActionButton implements OnChanges {
  @Input({ required: true }) public game: IGameLight | null = null;
  @Input() public showText = false;
  public isGameFavorite = signal(false);
  protected readonly toast = inject(MessageService);
  private readonly userStore = inject(UserStore);
  private readonly authStore = inject(AuthStore);
  protected readonly utils = inject(UtilsService);

  public constructor() {
    effect(() => {
      const isUserConnected = this.authStore.isAuthenticated();
      if (!isUserConnected) {
        this.isGameFavorite.set(false);
      }
    });
  }

  public ngOnChanges(changes: SimpleChanges): void {
    const newGame = changes['game']?.currentValue as IGameLight | null;
    this.isGameFavorite.set(!!newGame?.isInUserLibrary);
  }

  public onToggleFavorite(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (!this.game) return;

    if (!this.authStore.isAuthenticated()) {
      this.toast.add({
        severity: 'warn',
        summary: this.utils.translate('dev.warn'),
        detail: this.utils.translate('auth.onlyForConnected'),
        life: 3000,
      });
      return;
    }

    if (!this.isGameFavorite()) {
      this.isGameFavorite.set(true);
      this.userStore.addGameToLibrary(this.game).then(isGameAdded => {
        if (!isGameAdded) {
          this.isGameFavorite.set(false);
        }
      });
    } else {
      this.isGameFavorite.set(false);
      this.userStore.removeGameFromLibrary(this.game.id).then(isGameRemoved => {
        if (!isGameRemoved) {
          this.isGameFavorite.set(true);
        }
      });
    }
  }

  public getAddLibraryIcon(): string {
    if (this.userStore.isAddGameLoading()) return 'pi pi-spin pi-spinner';
    if (this.isGameFavorite()) {
      return 'pi pi-bookmark-fill';
    } else {
      return 'pi pi-bookmark';
    }
  }

  public getLabel(): string {
    if (this.isGameFavorite()) {
      return 'library.remove.text';
    } else {
      return 'library.add.text';
    }
  }
  public getAriaLabel(): string {
    if (this.isGameFavorite()) {
      return 'library.remove.aria';
    } else {
      return 'library.add.aria';
    }
  }
}
