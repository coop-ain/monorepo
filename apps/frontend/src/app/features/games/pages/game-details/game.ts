import { Component, computed, effect, inject, OnDestroy } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { GameStore } from '../../stores/game.store';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { LibraryActionButton } from '../../../users/components/library-action-button/library-action-button';
import { UtilsService } from '../../../../core/services/utils.service';
import { Button } from 'primeng/button';
import { CreateAnnouncementDialog } from '../../../announcement/components/create-announcement/create-announcement-dialog';
import { GameAnnouncementList } from '../../../announcement/components/game-announcement-list/game-announcement-list';

@Component({
  selector: 'app-game',
  imports: [
    CommonModule,
    FormsModule,
    NgOptimizedImage,
    LibraryActionButton,
    Button,
    CreateAnnouncementDialog,
    GameAnnouncementList,
  ],
  templateUrl: './game.html',
  styleUrl: './game.scss',
})
export class Game implements OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly gameStore = inject(GameStore);
  private readonly utils = inject(UtilsService);
  public game = computed(() => this.gameStore.gameResource.value());
  private readonly gameId = toSignal(this.route.paramMap.pipe(map(params => params.get('igdbId'))));
  public createAnnouncementVisible = false;

  public constructor() {
    effect(() => {
      const id = this.gameId();
      if (!id) return;
      this.gameStore.loadGame(id);
      this.utils.scrollToTop();
    });
  }

  public ngOnDestroy(): void {
    this.gameStore.clearGame();
  }

  public openCreateAnnouncementDialog(): void {
    this.createAnnouncementVisible = true;
  }
  public closeCreateAnnouncementDialog(): void {
    this.createAnnouncementVisible = false;
  }
  public onAnnouncementCreated(): void {
    this.createAnnouncementVisible = false;
  }
}
