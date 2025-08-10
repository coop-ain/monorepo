import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { IAnnouncementFilters, IAnnouncementWithRelations, IPaginationResponse } from '@shared/src';
import { env } from '../../../../environments/environment';
import { Router } from '@angular/router';
import { UtilsService, waitForRequestCompletion } from '../../../core/services/utils.service';
import { MessageService } from 'primeng/api';
import { CreateAnnouncement } from '@shared/src/lib/interfaces/announcement/create-announcement.interface';
import { IAnnouncementLight } from '@shared/src/lib/interfaces/announcement/announcement-light.interface';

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
  public readonly isCreating = computed(() => this.createState().loading);
  public readonly createError = computed(() => this.createState().error);
  public readonly createSuccess = computed(() => this.createState().success);
  public readonly isLoadingDetails = computed(() => this.announcementResource.isLoading());
  public readonly announcementDetails = computed(() => this.announcementResource.value());
  public readonly detailsError = computed(() => this.announcementResource.error());
  private readonly messageService = inject(MessageService);
  // ===== SEARCH STATE =====
  // public readonly itemsPerPage = 20;
  // private readonly searchParams = signal<IAnnouncementSearch>({
  //   search: '',
  // });
  private readonly utils = inject(UtilsService);
  private readonly router = inject(Router);
  private readonly apiUrl = `${env.apiUrl}/announcements`;
  private readonly itemsPerPage = 20;
  //   limit: this.itemsPerPage,
  private previousSearchGameAnnouncementParams: IAnnouncementFilters & {
    gameId: string | undefined;
  } = {
    gameId: undefined,
    limit: this.itemsPerPage,
    offset: 0,
    tags: [],
    statuses: [],
    search: '',
    sortBy: 'sessionDate',
    sortDirection: 'asc',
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
        this.messageService.add({
          severity: 'error',
          summary: this.utils.translate('dev.error'),
          detail: this.utils.translate('announcement.create.toast.error', {
            error: error.error.message[0],
          }),
          sticky: true,
        });
      }
      if (state.success) {
        this.messageService.add({
          severity: 'success',
          summary: this.utils.translate('dev.success'),
          detail: this.utils.translate('announcement.create.toast.success'),
          life: 3000,
        });
        this._createAnnouncementData.set(null);
      }
    });
  }

  // ===== MÉTHODES PUBLIQUES =====
  public async createAnnouncement(announcementData: CreateAnnouncement): Promise<boolean> {
    console.log('🚀 Creating announcement:', announcementData);
    this._createAnnouncementData.set(announcementData);
    try {
      await waitForRequestCompletion(() => this.createAnnouncementResource);
    } catch (err) {
      console.error('Error creating announcement:', err);
      return false;
    }
    return true;
  }

  public loadAnnouncementDetails(id: string): void {
    this.announcementId.set(id);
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
