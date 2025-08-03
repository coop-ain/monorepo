import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameCard } from '../../components/game-card/game-card';
import { GameStore } from '../../store/game.store';

@Component({
  selector: 'app-games',
  imports: [CommonModule, GameCard],
  templateUrl: './games.html',
  styleUrl: './games.scss',
})
export class Games {
  private readonly gameStore = inject(GameStore);
  protected gameResource = this.gameStore.searchResource;
}
