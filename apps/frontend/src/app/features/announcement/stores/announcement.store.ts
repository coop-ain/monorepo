import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse, httpResource } from '@angular/common/http';
import { IAnnouncementFilters, IAnnouncementWithRelations, IPaginationResponse } from '@shared/src';
import { env } from '../../../../environments/environment';
import { UtilsService, waitForRequestCompletion } from '../../../core/services/utils.service';
import { CreateAnnouncement } from '@shared/src/lib/interfaces/announcement/create-announcement.interface';
import { IUpdateAnnouncementData } from '@shared/src/lib/domain/modules/announcement/update-announcement-data.interface';
import { IAnnouncementLight } from '@shared/src/lib/interfaces/announcement/announcement-light.interface';
import { catchError, Observable, of, tap, throwError } from 'rxjs';

export interface CreateAnnouncementState {
  loading: boolean;
  error: Error | undefined;
  success: boolean;
}

@Injectable({ providedIn: 'root' })
export class AnnouncementStore {
  // ===== COMPUTED STATES DÉRIVÉS =====
  public readonly createState = computed<CreateAnnouncementState>(() => ({
    loading: this.createAnnouncementResource.isLoading(),
    error: this.createAnnouncementResource.error(),
    success:
      this.createAnnouncementResource.hasValue() &&
      this.createAnnouncementResource.value() !== null,
  }));
  public readonly isLoadingDetails = computed(() => this.announcementResource.isLoading());
  public readonly announcementDetails = computed(() => this.announcementResource.value());
  public readonly detailsError = computed(() => this.announcementResource.error());
  // ===== SEARCH STATE =====
  // public readonly itemsPerPage = 20;
  // private readonly searchParams = signal<IAnnouncementSearch>({
  //   search: '',
  private readonly http = inject(HttpClient);
  // });
  private readonly utils = inject(UtilsService);
  private readonly apiUrl = `${env.apiUrl}/announcements`;
  private readonly itemsPerPage = 20;
  // Edit announcement signal
  private readonly _editAnnouncementSignal = signal<IAnnouncementWithRelations | null>(null);
  public readonly editAnnouncementSignal = this._editAnnouncementSignal.asReadonly();
  //   limit: this.itemsPerPage,
  public readonly initialSearchParams: IAnnouncementFilters = {
    limit: this.itemsPerPage,
    offset: 0,
    tags: [],
    statuses: [],
    search: '',
    sortBy: 'sessionDate',
    sortDirection: 'asc',
  };
  private previousSearchGameAnnouncementParams: IAnnouncementFilters & {
    gameId: string | undefined;
  } = {
    ...this.initialSearchParams,
    gameId: undefined,
  };
  private readonly searchGameAnnouncementParams = signal<
    IAnnouncementFilters & { gameId: string | undefined }
  >(this.previousSearchGameAnnouncementParams);
  public readonly searchGameAnnouncementResource = httpResource<
    IPaginationResponse<IAnnouncementLight>
  >(
    () => {
      const params = this.searchGameAnnouncementParams();
      const { gameId, ...queryParams } = params;
      if (!gameId) return;
      console.dir(this.initialSearchParams);
      console.dir(queryParams);
      const searchParams = new URLSearchParams({
        limit: (queryParams.limit || this.itemsPerPage).toString(),
        offset: (queryParams.offset || 0).toString(),
        search: queryParams.search ?? '',
        sortBy: queryParams.sortBy ?? 'sessionDate',
        sortDirection: queryParams.sortDirection ?? '',
      });
      if (queryParams.tags?.length) {
        queryParams.tags.forEach(tag => {
          searchParams.append('tags', tag);
        });
      }

      // Arrays - statuses
      if (queryParams.statuses?.length) {
        queryParams.statuses.forEach(status => {
          searchParams.append('statuses', status);
        });
      }
      return {
        url: `${this.apiUrl}/game/${gameId}?${searchParams}`,
        method: 'GET' as const,
      };
    },
    {
      defaultValue: {
        data: [],
        total: 0,
        page: 1,
        limit: this.itemsPerPage,
        offset: 0,
        totalPages: 0,
        hasMore: false,
      } as IPaginationResponse<IAnnouncementLight>,
    }
  );
  private readonly _createAnnouncementData = signal<CreateAnnouncement | null>(null);
  public readonly createAnnouncementResource = httpResource<IAnnouncementWithRelations | null>(
    () => {
      const data = this._createAnnouncementData();
      if (!data) return;

      return {
        url: this.apiUrl,
        method: 'POST' as const,
        body: data,
      };
    },
    {
      defaultValue: null,
    }
  );
  // ===== ANNOUNCEMENT DETAILS STATE =====
  private readonly announcementId = signal<string | null>(null);
  public readonly announcementResource = httpResource<IAnnouncementWithRelations | null>(
    () => {
      const id = this.announcementId();
      return id ? { url: `${this.apiUrl}/${id}`, method: 'GET' as const } : undefined;
    },
    {
      defaultValue: null,
    }
  );

  public constructor() {
    effect(() => {
      const state = this.createState();
      if (state.error) {
        const error = state.error as HttpErrorResponse;
        console.error('An Error creating announcement:', error.error.message);
        this.utils.showStickyErrorToast(
          this.utils.translate('app.toast.error', {
            error: error.error.message,
          })
        );
      }
      if (state.success) {
        this.utils.showSuccessToast(this.utils.translate('announcement.create.toast.success'));
        this._createAnnouncementData.set(null);
      }
    });
  }

  //  ===== JOIN ANNOUNCEMENT =====
  public joinAnnouncement(announcementId: string): Observable<IAnnouncementWithRelations> {
    return this.http
      .post<IAnnouncementWithRelations>(`${this.apiUrl}/${announcementId}/join`, {})
      .pipe(
        tap((updatedAnnouncement: IAnnouncementWithRelations) => {
          this.announcementResource.set(updatedAnnouncement);
          this.searchGameAnnouncementResource.reload();
          this.utils.showSuccessToast(this.utils.translate('announcement.join.toast.success'));
        }),
        catchError((error: HttpErrorResponse) => {
          console.error('An Error creating announcement:', error.error.message);
          const errorMsg = this.utils.translate('app.toast.error', {
            error: error.error.message,
          });
          this.utils.showStickyErrorToast(errorMsg);
          return throwError(() => new Error(errorMsg));
        })
      );
  }

  //  ===== LEAVE ANNOUNCEMENT =====
  public leaveAnnouncement(announcementId: string): Observable<IAnnouncementWithRelations> {
    return this.http
      .delete<IAnnouncementWithRelations>(`${this.apiUrl}/${announcementId}/leave`, {})
      .pipe(
        tap((updatedAnnouncement: IAnnouncementWithRelations) => {
          this.announcementResource.set(updatedAnnouncement);
          this.searchGameAnnouncementResource.reload();
          this.utils.showSuccessToast(this.utils.translate('announcement.leave.toast.success'));
        }),
        catchError((error: HttpErrorResponse) => {
          console.error('An Error creating announcement:', error.error.message);
          const errorMsg = this.utils.translate('app.toast.error', {
            error: error.error.message,
          });
          this.utils.showStickyErrorToast(errorMsg);
          return throwError(() => new Error(errorMsg));
        })
      );
  }

  public cancelAnnouncement(announcementId: string): Observable<IAnnouncementWithRelations> {
    return this.http
      .patch<IAnnouncementWithRelations>(`${this.apiUrl}/${announcementId}/cancel`, {})
      .pipe(
        tap((updatedAnnouncement: IAnnouncementWithRelations) => {
          this.announcementResource.set(updatedAnnouncement);
          this.searchGameAnnouncementResource.reload();
          this.utils.showSuccessToast(this.utils.translate('announcement.cancel.toast.success'));
        }),
        catchError((error: HttpErrorResponse) => {
          console.error('An Error creating announcement:', error.error.message);
          const errorMsg = this.utils.translate('app.toast.error', {
            error: error.error.message,
          });
          this.utils.showStickyErrorToast(errorMsg);
          return throwError(() => new Error(errorMsg));
        })
      );
  }

  public async createAnnouncement(announcementData: CreateAnnouncement): Promise<boolean> {
    console.log('🚀 Creating announcement:', announcementData);
    this._createAnnouncementData.set(announcementData);
    try {
      await waitForRequestCompletion(() => this.createAnnouncementResource);
    } catch (err) {
      console.error('Error creating announcement:', err);
      return false;
    }
    this.searchGameAnnouncementResource.reload();
    return true;
  }

  public updateAnnouncement(
    announcementId: string,
    updateData: IUpdateAnnouncementData
  ): Observable<IAnnouncementWithRelations | undefined> {
    return this.http
      .patch<IAnnouncementWithRelations>(`${this.apiUrl}/${announcementId}`, updateData)
      .pipe(
        tap((updatedAnnouncement: IAnnouncementWithRelations) => {
          this.searchGameAnnouncementResource.reload();
          this.announcementResource.set(updatedAnnouncement);
          this.utils.showSuccessToast(this.utils.translate('announcement.update.success'));
        }),
        catchError((error: HttpErrorResponse) => {
          console.error('Error updating announcement:', error);
          const errorMsg = this.utils.translate('app.toast.error', {
            error: error.error?.message || error.message,
          });
          this.utils.showStickyErrorToast(errorMsg);
          return of(undefined);
        })
      );
  }

  public loadAnnouncementDetails(id: string): void {
    this.announcementId.set(id);
  }

  public triggerEditAnnouncement(announcement: IAnnouncementWithRelations): void {
    this._editAnnouncementSignal.set(announcement);
  }

  public clearEditAnnouncementSignal(): void {
    this._editAnnouncementSignal.set(null);
  }
  public searchGameAnnouncements(
    filters: IAnnouncementFilters & {
      gameId: string | undefined;
    }
  ): void {
    this.searchGameAnnouncementParams.set(filters);
    this.previousSearchGameAnnouncementParams = filters;
  }
}
