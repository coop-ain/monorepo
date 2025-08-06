import { effect, inject, Injectable, signal } from '@angular/core';
import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { IGame, IGameLight, IGameSearch, IPaginationResponse } from '@shared/src';
import { env } from '../../../../environments/environment';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class GameStore {
  private readonly router = inject(Router);
  private readonly apiUrl = `${env.apiUrl}/games`;
  public readonly itemsPerPageValues = [30, 50, 100];
  private previousSearchParams: IGameSearch = {
    search: '',
    limit: this.itemsPerPageValues[0],
    offset: 0,
  };
  private readonly searchParams = signal<IGameSearch>(this.previousSearchParams);
  public readonly searchResource = httpResource<IPaginationResponse<IGameLight>>(
    () => {
      const params = this.searchParams();

      return {
        url: `${this.apiUrl}/search`,
        params: {
          search: params.search || '',
          limit: (params.limit || this.itemsPerPageValues[0]).toString(),
          offset: (params.offset || 0).toString(),
        },
      };
    },
    {
      defaultValue: {
        total: 0,
        data: [],
        page: 1,
        limit: this.itemsPerPageValues[0],
        offset: 0,
        totalPages: 0,
        hasMore: false,
      },
    }
  );
  /* GAME DETAILS */
  private readonly gameId = signal<string | null>(null);
  public readonly gameResource = httpResource<IGame | null>(
    () => {
      if (!this.gameId()) {
        return {
          url: '',
          disabled: true,
        };
      }

      return {
        url: `${this.apiUrl}/${this.gameId()}`,
      };
    },
    {
      defaultValue: null,
    }
  );

  public constructor() {
    effect(() => {
      const error = this.gameResource.error() as HttpErrorResponse;
      if (error?.error.statusCode === 404) {
        console.dir(error);
        void this.router.navigateByUrl('/home');
      }
    });
  }

  public search(query: string, limit = 20, offset = 0): void {
    query = query.trim();
    if (
      query === this.previousSearchParams.search &&
      limit === this.previousSearchParams.limit &&
      offset === this.previousSearchParams.offset
    ) {
      return;
    } else if (query !== this.previousSearchParams.search) {
      offset = 0;
    }
    this.searchParams.set({
      search: query,
      limit: limit,
      offset: offset,
    });
    this.previousSearchParams = {
      search: query,
      limit: limit,
      offset: offset,
    };
  }

  public loadGame(id: string): void {
    if (this.gameId()?.trim() !== id.trim()) {
      this.gameResource.reload();
    }
    this.gameId.set(id);
  }

  public clearGame(): void {
    this.gameId.set(null);
  }
}
