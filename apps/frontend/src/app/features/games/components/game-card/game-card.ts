import { Component, effect, inject, Input, OnChanges, signal, SimpleChanges } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { Skeleton } from 'primeng/skeleton';
import { Button } from 'primeng/button';
import { Tooltip } from 'primeng/tooltip';
import { RouterLink } from '@angular/router';
import { IGameLight } from '@shared/src';
import { LanguageService } from '../../../../core/services/language.service';
import { TranslatePipe } from '@ngx-translate/core';
import { UserStore } from '../../../users/stores/user.store';

@Component({
  selector: 'app-game-card',
  imports: [CommonModule, Skeleton, Button, Tooltip, RouterLink, NgOptimizedImage, TranslatePipe],
  templateUrl: './game-card.html',
  styleUrl: './game-card.scss',
})
export class GameCard implements OnChanges {
  @Input() public game: IGameLight | null = null;
  @Input() public loading = false;
  public isGameFavorite = signal(false);
  protected readonly languageService = inject(LanguageService);
  private readonly userStore = inject(UserStore);

  public constructor() {
    effect(() => {
      const error = this.userStore.isAddGameError();
      if (error && this.game?.id) {
        console.error('Erreur lors de l’ajout du jeu à la bibliothèque', error);
        console.dir(this.userStore.addGameToLibraryResource.error());
        this.isGameFavorite.set(false);
      }
    });
    effect(() => {
      const error = this.userStore.isRemoveGameError();
      if (error && this.game?.id) {
        console.error('Erreur lors de la suppression du jeu de la bibliothèque', error);
        console.dir(this.userStore.removeGameFromLibraryResource.error());
        this.isGameFavorite.set(true);
      }
    });
  }

  public ngOnChanges(changes: SimpleChanges): void {
    console.dir(this.game);
    const newGame = changes['game']?.currentValue as IGameLight | null;
    this.isGameFavorite.set(!!newGame?.isInUserLibrary);
  }
  public onToggleFavorite(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (!this.game) return;
    if (!this.isGameFavorite()) {
      this.isGameFavorite.set(true);
      this.userStore.addGameToLibrary(this.game.id);
    } else {
      this.isGameFavorite.set(false);
      this.userStore.removeGameFromLibrary(this.game.id);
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
}
