import { AnnouncementStore } from './announcement.store';
import { TestBed } from '@angular/core/testing';
import { EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { UtilsService } from '../../../core/services/utils.service';
import { AnnouncementStatus, AnnouncementTag, IAnnouncementWithRelations } from '@shared/src';
import { CreateAnnouncement } from '@shared/src/lib/interfaces/announcement/create-announcement.interface';

describe('AnnouncementStore', () => {
  let store: AnnouncementStore;
  let utilsService: jest.Mocked<UtilsService>;
  let httpMock: HttpTestingController;

  const mockCreateAnnouncement: CreateAnnouncement = {
    title: 'Test Announcement',
    description: 'Test Description',
    gameId: 'game-123',
    sessionDate: Date.now() / 1000,
    nbWantedPlayers: 4,
    tags: [AnnouncementTag.CASUAL],
    estimatedDuration: 2,
  };

  const mockFilters = {
    limit: 20,
    offset: 0,
    tags: [AnnouncementTag.CASUAL],
    statuses: [AnnouncementStatus.OPEN],
    search: 'test',
    sortBy: 'sessionDate' as const,
    sortDirection: 'asc' as const,
    gameId: 'game-123',
  };

  beforeEach(async () => {
    const utilsServiceMock = {
      translate: jest.fn().mockReturnValue('translated text'),
      showStickyErrorToast: jest.fn(),
      showSuccessToast: jest.fn(),
    };

    await TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: UtilsService, useValue: utilsServiceMock },
      ],
    }).compileComponents();

    utilsService = TestBed.inject(UtilsService) as jest.Mocked<UtilsService>;
    httpMock = TestBed.inject(HttpTestingController);

    runInInjectionContext(TestBed.inject(EnvironmentInjector), () => {
      store = new AnnouncementStore();
    });
  });

  it('should initialize with default searchGameAnnouncementResource value', () => {
    const value = store.searchGameAnnouncementResource.value();
    expect(value.total).toBe(0);
    expect(value.data).toEqual([]);
    expect(value.limit).toBe(20);
    expect(value.offset).toBe(0);
  });

  it('should have default initial search params', () => {
    expect(store.initialSearchParams).toEqual({
      limit: 20,
      offset: 0,
      tags: [],
      statuses: [],
      search: '',
      sortBy: 'sessionDate',
      sortDirection: 'asc',
    });
  });

  it('should initialize createState with default values', () => {
    const createState = store.createState();
    expect(createState.loading).toBe(false);
    expect(createState.error).toBeUndefined();
    expect(createState.success).toBe(false);
  });

  it('should set announcement ID when loadAnnouncementDetails is called', () => {
    store.loadAnnouncementDetails('announcement-123');
    expect(store['announcementId']()).toBe('announcement-123');
  });

  it('should set edit announcement signal', () => {
    const mockAnnouncement = {
      announcement: { id: 'test-id', title: 'Test' },
      owner: { id: 'owner-id', displayName: 'Owner' },
      game: { id: 'game-id', name: 'Game' },
      participants: [],
    } as any;

    store.triggerEditAnnouncement(mockAnnouncement);
    expect(store.editAnnouncementSignal()).toBe(mockAnnouncement);
  });

  it('should clear edit announcement signal', () => {
    const mockAnnouncement = {
      announcement: { id: 'test-id' },
      owner: { id: 'owner-id' },
      game: { id: 'game-id' },
      participants: [],
    } as any;

    store.triggerEditAnnouncement(mockAnnouncement);
    store.clearEditAnnouncementSignal();
    expect(store.editAnnouncementSignal()).toBe(null);
  });

  it('should update search params when searchGameAnnouncements is called', () => {
    store.searchGameAnnouncements(mockFilters);
    expect(store['searchGameAnnouncementParams']()).toEqual(mockFilters);
    expect(store['previousSearchGameAnnouncementParams']).toEqual(mockFilters);
  });

  it('should set create announcement data when calling createAnnouncement', () => {
    store.createAnnouncement(mockCreateAnnouncement);
    expect(store['_createAnnouncementData']()).toBe(mockCreateAnnouncement);
  });

  it('should return Promise when calling createAnnouncement', () => {
    const result = store.createAnnouncement(mockCreateAnnouncement);
    expect(result).toBeDefined();
    expect(result instanceof Promise).toBe(true);
  });

  it('should disable announcementResource when announcementId is null', () => {
    store['announcementId'].set(null);
    expect(store['announcementId']()).toBeNull();
    expect(store.announcementResource.value()).toBeNull();
  });

  it('should enable announcementResource with non-null announcementId', () => {
    store.loadAnnouncementDetails('test-id');
    expect(store['announcementId']()).toBe('test-id');
    expect(typeof store.announcementResource.isLoading()).toBe('boolean');
  });

  it('should have computed properties working correctly', () => {
    expect(typeof store.isLoadingDetails()).toBe('boolean');
    expect(store.announcementDetails()).toBeNull();
    expect(store.detailsError()).toBeUndefined();
  });

  it('should not trigger HTTP request when gameId is undefined in searchGameAnnouncements', () => {
    const filtersWithoutGameId = { ...mockFilters, gameId: undefined };
    store.searchGameAnnouncements(filtersWithoutGameId);

    const resourceState = store.searchGameAnnouncementResource.value();
    expect(resourceState.data).toEqual([]);
  });

  describe('HTTP Methods', () => {
    afterEach(() => {
      httpMock.verify();
    });

    it('should join announcement and handle success', () => {
      const mockResponse: IAnnouncementWithRelations = {
        announcement: { id: 'test-id', title: 'Test' },
        owner: { id: 'owner-id', displayName: 'Owner' },
        game: { id: 'game-id', name: 'Game' },
        participants: [],
      } as any;

      const reloadSpy = jest.spyOn(store.searchGameAnnouncementResource, 'reload');

      store.joinAnnouncement('test-id').subscribe(response => {
        expect(response).toEqual(mockResponse);
        expect(utilsService.showSuccessToast).toHaveBeenCalled();
        expect(reloadSpy).toHaveBeenCalled();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/announcements/test-id/join');
      expect(req.request.method).toBe('POST');
      req.flush(mockResponse);
    });

    it('should leave announcement and handle success', () => {
      const mockResponse: IAnnouncementWithRelations = {
        announcement: { id: 'test-id', title: 'Test' },
        owner: { id: 'owner-id', displayName: 'Owner' },
        game: { id: 'game-id', name: 'Game' },
        participants: [],
      } as any;

      const reloadSpy = jest.spyOn(store.searchGameAnnouncementResource, 'reload');

      store.leaveAnnouncement('test-id').subscribe(response => {
        expect(response).toEqual(mockResponse);
        expect(utilsService.showSuccessToast).toHaveBeenCalled();
        expect(reloadSpy).toHaveBeenCalled();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/announcements/test-id/leave');
      expect(req.request.method).toBe('DELETE');
      req.flush(mockResponse);
    });

    it('should cancel announcement and handle success', () => {
      const mockResponse: IAnnouncementWithRelations = {
        announcement: { id: 'test-id', title: 'Test' },
        owner: { id: 'owner-id', displayName: 'Owner' },
        game: { id: 'game-id', name: 'Game' },
        participants: [],
      } as any;

      const reloadSpy = jest.spyOn(store.searchGameAnnouncementResource, 'reload');

      store.cancelAnnouncement('test-id').subscribe(response => {
        expect(response).toEqual(mockResponse);
        expect(utilsService.showSuccessToast).toHaveBeenCalled();
        expect(reloadSpy).toHaveBeenCalled();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/announcements/test-id/cancel');
      expect(req.request.method).toBe('PATCH');
      req.flush(mockResponse);
    });

    it('should update announcement and handle success', () => {
      const updateData = { title: 'Updated Title' };
      const mockResponse: IAnnouncementWithRelations = {
        announcement: { id: 'test-id', title: 'Updated Title' },
        owner: { id: 'owner-id', displayName: 'Owner' },
        game: { id: 'game-id', name: 'Game' },
        participants: [],
      } as any;

      const reloadSpy = jest.spyOn(store.searchGameAnnouncementResource, 'reload');

      store.updateAnnouncement('test-id', updateData).subscribe(response => {
        expect(response).toEqual(mockResponse);
        expect(utilsService.showSuccessToast).toHaveBeenCalled();
        expect(reloadSpy).toHaveBeenCalled();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/announcements/test-id');
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual(updateData);
      req.flush(mockResponse);
    });

    it('should handle join announcement error', () => {
      store.joinAnnouncement('test-id').subscribe({
        next: () => fail('Should have failed'),
        error: error => {
          expect(error).toBeDefined();
          expect(utilsService.showStickyErrorToast).toHaveBeenCalled();
        },
      });

      const req = httpMock.expectOne('http://localhost:3000/api/announcements/test-id/join');
      req.flush({ message: 'Error message' }, { status: 400, statusText: 'Bad Request' });
    });
  });

  it('should clear create announcement data when setting null', () => {
    store['_createAnnouncementData'].set(mockCreateAnnouncement);
    expect(store['_createAnnouncementData']()).toBe(mockCreateAnnouncement);

    store['_createAnnouncementData'].set(null);
    expect(store['_createAnnouncementData']()).toBeNull();
  });
});
