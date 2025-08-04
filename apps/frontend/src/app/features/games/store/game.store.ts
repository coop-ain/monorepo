import { computed, Injectable, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { IGameLight, IGameSearch, IPaginationResponse } from '@shared/src';
import { env } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class GameStore {
  private readonly apiUrl = `${env.apiUrl}/games`;
  private previousSearchParams: IGameSearch = {
    search: '',
    limit: 20,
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
          limit: (params.limit || 20).toString(),
          offset: (params.offset || 0).toString(),
        },
      };
    },
    {
      defaultValue: {
        total: 0,
        data: [],
        page: 1,
        limit: 20,
        offset: 0,
        totalPages: 0,
        hasMore: false,
      },
    }
  );
  public readonly paginatedGames = computed(() => this.searchResource.value());

  public search(query: string, limit = 20, offset = 0): void {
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

  // public loadMore(): void {
  //   const current = this.searchParams();
  //   const currentPagination = this.pagination();
  //
  //   if (!currentPagination?.hasMore) return;
  //
  //   this.searchParams.set({
  //     ...current,
  //     offset: (current.offset || 0) + (current.limit || 20),
  //   });
  // }

  // public changePagination(limit: number, offset = 0): void {
  //   const current = this.searchParams();
  //   this.searchParams.set({
  //     ...current,
  //     limit,
  //     offset,
  //   });
  // }
}
