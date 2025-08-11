import { Component, computed, effect, inject, OnDestroy, signal } from '@angular/core';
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
import { TranslatePipe } from '@ngx-translate/core';
import { AuthStore } from '../../../authentication/stores/auth.store';
import { AnnouncementFilters } from '../../../announcement/components/announcement-filters/announcement-filters';
import { AnnouncementStore } from '../../../announcement/stores/announcement.store';
import { IAnnouncement, IAnnouncementFilters, IAnnouncementWithRelations } from '@shared/src';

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
    TranslatePipe,
    AnnouncementFilters,
  ],
  templateUrl: './game.html',
  styleUrl: './game.scss',
})
export class Game implements OnDestroy {
  public createAnnouncementVisible = false;
  public editMode = signal(false);
  public announcementToEdit = signal<IAnnouncement | undefined>(undefined);
  private readonly route = inject(ActivatedRoute);
  private readonly gameStore = inject(GameStore);
  public game = computed(() => this.gameStore.gameResource.value());
  private readonly announcementStore = inject(AnnouncementStore);
  public currentFilters = signal<IAnnouncementFilters>(this.announcementStore.initialSearchParams);
  private readonly authStore = inject(AuthStore);
  private readonly utils = inject(UtilsService);
  private readonly gameId = toSignal(this.route.paramMap.pipe(map(params => params.get('igdbId'))));

  public constructor() {
    effect(() => {
      const id = this.gameId();
      if (!id) return;
      this.gameStore.loadGame(id);
      this.utils.scrollToTop();
    });

    // Écouter le signal d'édition du store
    effect(() => {
      const announcementToEdit = this.announcementStore.editAnnouncementSignal();
      if (announcementToEdit) {
        this.onAnnouncementEdit(announcementToEdit);
        this.announcementStore.clearEditAnnouncementSignal();
      }
    });
  }

  public ngOnDestroy(): void {
    this.gameStore.clearGame();
  }

  public openCreateAnnouncementDialog(): void {
    if (!this.authStore.isAuthenticated()) {
      this.utils.showUserConnectedOnlyToast();
      return;
    }
    this.editMode.set(false);
    this.announcementToEdit.set(undefined);
    this.createAnnouncementVisible = true;
  }

  public onAnnouncementEdit(announcement: IAnnouncementWithRelations): void {
    if (!this.authStore.isAuthenticated()) {
      this.utils.showUserConnectedOnlyToast();
      return;
    }

    this.editMode.set(true);
    this.announcementToEdit.set(announcement.announcement);
    this.createAnnouncementVisible = true;
  }
}
