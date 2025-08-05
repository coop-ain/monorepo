import { Component, inject, Input, OnChanges, signal, SimpleChanges } from '@angular/core';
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

  public ngOnChanges(changes: SimpleChanges): void {
    const newGame = changes['game']?.currentValue as IGameLight | null;
    this.isGameFavorite.set(!!newGame?.isInUserLibrary);
  }
  public onToggleFavorite(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.game) {
      if (!this.isGameFavorite()) {
        this.userStore.addGameToLibrary(this.game.id);
        this.isGameFavorite.set(true);
      } else {
        console.log('remove');
        this.isGameFavorite.set(false);
      }
    }
  }
}
