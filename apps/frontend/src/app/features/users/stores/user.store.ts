import { computed, Injectable, signal } from '@angular/core';
import { env } from '../../../../environments/environment';
import { httpResource } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class UserStore {
  private readonly apiUrl = `${env.apiUrl}/users`;

  /* ADD GAME TO LIBRARY */
  private readonly gameIdToAdd = signal<string | null>(null);
  public readonly addGameToLibraryResource = httpResource<void>(
    () => {
      const gameId = this.gameIdToAdd();
      if (!gameId) return;
      console.log('Call to add game to library');
      return {
        method: 'PUT',
        url: `${this.apiUrl}/library/${gameId}`,
        body: null,
      };
    },
    {
      defaultValue: undefined,
    }
  );
  public readonly isAddGameLoading = computed(() => this.addGameToLibraryResource.isLoading());
  public readonly isAddGameError = computed(() => this.addGameToLibraryResource.error());

  public addGameToLibrary(gameId: string): void {
    if (this.gameIdToAdd() === gameId) return;
    this.gameIdToAdd.set(gameId);
  }

  /* REMOVE GAME FROM LIBRARY */
  private readonly gameIdToRemove = signal<string | null>(null);
  public readonly removeGameFromLibraryResource = httpResource<void>(
    () => {
      const gameId = this.gameIdToRemove();
      if (!gameId) return;
      console.log('Call to remove game from library');
      return {
        method: 'DELETE',
        url: `${this.apiUrl}/library/${gameId}`,
        body: null,
      };
    },
    {
      defaultValue: undefined,
    }
  );
  public readonly isRemoveGameLoading = computed(() =>
    this.removeGameFromLibraryResource.isLoading()
  );
  public readonly isRemoveGameError = computed(() => this.removeGameFromLibraryResource.error());

  public removeGameFromLibrary(gameId: string): void {
    if (this.gameIdToRemove() === gameId) return;
    this.gameIdToRemove.set(gameId);
  }
}
