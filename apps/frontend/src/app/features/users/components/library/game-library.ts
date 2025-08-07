import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { UserStore } from '../../stores/user.store';
import { LanguageService } from '../../../../core/services/language.service';
import { UtilsService } from '../../../../core/services/utils.service';

@Component({
  selector: 'app-game-library',
  imports: [CommonModule, TranslatePipe],
  templateUrl: './game-library.html',
  styleUrl: './game-library.scss',
})
export class GameLibrary {
  protected readonly languageService = inject(LanguageService);
  protected readonly utils = inject(UtilsService);
  private readonly userStore = inject(UserStore);
  public bookmarks = computed(() => this.userStore.library());
  public isLoading = computed(() => this.userStore.isLibraryLoading());
}
