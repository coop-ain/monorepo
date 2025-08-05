import { Injectable, signal } from '@angular/core';
import { env } from '../../../../environments/environment';
import { httpResource } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class UserStore {
  private readonly apiUrl = `${env.apiUrl}/users`;
  private readonly gameIdToAdd = signal<string | null>(null);
  public readonly addGameToLibraryResource = httpResource<void>(
    () => {
      const gameId = this.gameIdToAdd();
      if (!gameId) {
        return { url: '', disabled: true };
      }

      return {
        method: 'PUT',
        url: `${env.apiUrl}/users/library/${gameId}`,
        body: null,
      };
    },
    {
      defaultValue: undefined,
    }
  );
  public addGameToLibrary(gameId: string): void {
    if (this.gameIdToAdd() === gameId) return;
    this.gameIdToAdd.set(gameId);
  }
}
