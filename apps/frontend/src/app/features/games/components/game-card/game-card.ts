import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Skeleton } from 'primeng/skeleton';
import { Button } from 'primeng/button';
import { Tooltip } from 'primeng/tooltip';
import { RouterLink } from '@angular/router';
import { IGameLight } from '@shared/src';
import { LanguageService } from '../../../../core/services/language.service';

@Component({
  selector: 'app-game-card',
  imports: [CommonModule, Skeleton, Button, Tooltip, RouterLink],
  templateUrl: './game-card.html',
  styleUrl: './game-card.scss',
})
export class GameCard {
  protected readonly languageService = inject(LanguageService);
  @Input() public game: IGameLight | null = null;
  @Input() public loading = false;

  @Output() public toggleFavorite = new EventEmitter<IGameLight>();

  public onToggleFavorite(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.game) {
      this.toggleFavorite.emit(this.game);
    }
  }
}
