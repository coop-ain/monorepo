import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { env } from '../../../../environments/environment';
import { httpResource } from '@angular/common/http';
import { IGameLight, IPaginationResponse } from '@shared/src';
import { AuthStore } from '../../authentication/stores/auth.store';

@Injectable({ providedIn: 'root' })
export class UserStore {
  private readonly authStore = inject(AuthStore);
  private readonly apiUrl = `${env.apiUrl}/users`;
  private readonly _library = signal<IPaginationResponse<IGameLight>>({
    total: 0,
    data: [],
    page: 1,
    limit: 50,
    offset: 0,
    totalPages: 0,
    hasMore: false,
  });
  public readonly library = computed(() => {
    const lib = this._library();
    return {
      ...lib,
      data: [...lib.data].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, {
          sensitivity: 'base',
          numeric: true,
        })
      ),
    };
  });
  /* ADD GAME TO LIBRARY */
  private readonly gameIdToAdd = signal<string | null>(null);
  public readonly addGameToLibraryResource = httpResource<void>(
    () => {
      const gameId = this.gameIdToAdd();
      if (!gameId) return;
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
  /* GET USER LIBRARY */
  private readonly libraryOptions = signal<{ limit?: number; offset?: number }>({
    limit: 50,
    offset: 0,
  });
  public readonly libraryResource = httpResource<IPaginationResponse<IGameLight>>(
    () => {
      if (!this.authStore.isAuthenticated()) return;
      const { limit, offset } = this.libraryOptions();
      return {
        method: 'GET',
        url: `${this.apiUrl}/library`,
        params: {
          limit: (limit || 50).toString(),
          offset: (offset || 0).toString(),
        },
      };
    },
    {
      defaultValue: {
        total: 0,
        data: [],
        page: 1,
        limit: 50,
        offset: 0,
        totalPages: 0,
        hasMore: false,
      },
    }
  );
  public readonly isLibraryLoading = computed(() => this.libraryResource.isLoading());
  public readonly isLibraryError = computed(() => this.libraryResource.error());

  public constructor() {
    effect(() => {
      const serverLibrary = this.libraryResource.value();
      if (serverLibrary && serverLibrary.data.length > 0) {
        this._library.set(serverLibrary);
      }
    });
  }

  public async addGameToLibrary(gameToAdd: IGameLight): Promise<boolean> {
    const current = this._library();
    this._library.set({
      ...current,
      data: [...current.data, gameToAdd],
      total: current.total + 1,
    });

    this.gameIdToAdd.set(gameToAdd.id);
    this.addGameToLibraryResource.reload();

    try {
      await this.waitForRequestCompletion(() => this.addGameToLibraryResource);
    } catch (err) {
      console.error('Error adding game to library:', err);
      this._library.set(current);
      return false;
    }
    return true;
  }

  public async removeGameFromLibrary(gameId: string): Promise<boolean> {
    const current = this._library();

    this._library.set({
      ...current,
      data: current.data.filter(game => game.id !== gameId),
      total: current.total - 1,
    });

    this.gameIdToRemove.set(gameId);
    this.removeGameFromLibraryResource.reload();

    try {
      await this.waitForRequestCompletion(() => this.removeGameFromLibraryResource);
    } catch (err) {
      console.error('Error removing game from library:', err);
      this._library.set(current);
      return false;
    }
    return true;
  }

  private waitForRequestCompletion(resourceGetter: () => any): Promise<void> {
    return new Promise((resolve, reject) => {
      const checkStatus = () => {
        const resource = resourceGetter();
        console.log('Checking status', resource.isLoading());
        if (!resource.isLoading()) {
          if (resource.error()) {
            reject(resource.error() as Error);
          } else {
            resolve();
          }
        } else {
          // Vérifier à nouveau dans 50ms
          setTimeout(checkStatus, 50);
        }
      };

      checkStatus();
    });
  }
}
