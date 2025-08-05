import { Component, computed, effect, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GameStore } from '../../stores/game.store';

@Component({
  selector: 'app-game',
  imports: [CommonModule, FormsModule, NgOptimizedImage],
  templateUrl: './game.html',
  styleUrl: './game.scss',
})
export class Game implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly gameStore = inject(GameStore);
  private gameId: string | null = null;
  public game = computed(() => this.gameStore.gameResource.value());
  public constructor() {
    effect(() => {
      const id = this.route.snapshot.paramMap.get('igdbId');
      if (id && id !== this.gameId) {
        this.gameId = id;
        this.gameStore.loadGame(id);
      }
    });
  }
  public ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('igdbId');
    if (id) {
      this.gameId = id;
      this.gameStore.loadGame(id);
    }
  }

  public ngOnDestroy(): void {
    this.gameStore.clearGame();
  }
}
