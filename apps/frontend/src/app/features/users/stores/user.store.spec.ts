import { TestBed } from '@angular/core/testing';
import { UserStore } from './user.store';
import { AuthStore } from '../../authentication/stores/auth.store';
import * as utilsModule from '../../../core/services/utils.service';
import { UtilsService } from '../../../core/services/utils.service';
import { IGameLight } from '@shared/src';
import { computed, signal } from '@angular/core';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

describe('UserStore', () => {
  let store: UserStore;
  const mockUser = signal(null);
  const authStoreMock = {
    user: computed(() => mockUser()),
    isAuthenticated: computed(() => !!mockUser()),
  };

  const utilsServiceMock = {
    waitForRequestCompletion: jest.fn(),
  };

  const sampleGame: IGameLight = { id: 'game1', name: 'Game One' } as any;

  function mockResource(resource: any) {
    resource.isLoading = () => false;
    resource.error = () => null;
    jest.spyOn(resource, 'reload').mockImplementation(() => true);
  }

  beforeEach(() => {
    jest.spyOn(utilsModule, 'waitForRequestCompletion').mockResolvedValue(undefined);
    utilsServiceMock.waitForRequestCompletion.mockResolvedValue(undefined);

    TestBed.configureTestingModule({
      providers: [
        UserStore,
        { provide: AuthStore, useValue: authStoreMock },
        { provide: UtilsService, useValue: utilsServiceMock },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
      ],
    });

    store = TestBed.inject(UserStore);
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should be created', () => {
    expect(store).toBeTruthy();
  });

  describe('addGameToLibrary', () => {
    it('should add a game successfully (server-driven)', async () => {
      mockResource(store.addGameToLibraryResource);

      jest.spyOn(store.libraryResource, 'reload').mockImplementation(() => {
        store['_library'].set({
          total: 1,
          data: [sampleGame],
          page: 1,
          limit: 50,
          offset: 0,
          totalPages: 1,
          hasMore: false,
        });
        return true;
      });

      const result = await store.addGameToLibrary(sampleGame);

      expect(result).toBe(true);
      expect(store.library().data).toContainEqual(sampleGame);
      expect(store.library().total).toBe(1);
    });

    it('should rollback if add fails', async () => {
      (store.addGameToLibraryResource as any).isLoading = () => false;
      (store.addGameToLibraryResource as any).error = () => new Error('fail');
      jest.spyOn(store.addGameToLibraryResource, 'reload').mockImplementation(() => true);
      jest.spyOn(utilsModule, 'waitForRequestCompletion').mockImplementation(async getter => {
        const r = getter();
        if (r.error()) throw r.error();
      });

      const initialLibrary = store.library();

      const result = await store.addGameToLibrary(sampleGame);

      expect(result).toBe(false);
      expect(store.library()).toEqual(initialLibrary);
    });
  });

  describe('removeGameFromLibrary', () => {
    beforeEach(() => {
      store['_library'].set({
        total: 1,
        data: [sampleGame],
        page: 1,
        limit: 50,
        offset: 0,
        totalPages: 1,
        hasMore: false,
      });
    });

    it('should remove a game successfully (server-driven)', async () => {
      mockResource(store.removeGameFromLibraryResource);

      store['_library'].set({
        total: 1,
        data: [sampleGame],
        page: 1,
        limit: 50,
        offset: 0,
        totalPages: 1,
        hasMore: false,
      });

      jest.spyOn(store.libraryResource, 'reload').mockImplementation(() => {
        store['_library'].set({
          total: 0,
          data: [],
          page: 1,
          limit: 50,
          offset: 0,
          totalPages: 0,
          hasMore: false,
        });
        return true;
      });

      const result = await store.removeGameFromLibrary(sampleGame.id);

      expect(result).toBe(true);
      expect(store.library().data.find(g => g.id === sampleGame.id)).toBeUndefined();
      expect(store.library().total).toBe(0);
      expect(
        utilsServiceMock.waitForRequestCompletion.mock.calls.length +
          (utilsModule.waitForRequestCompletion as jest.Mock).mock.calls.length
      ).toBeGreaterThan(0);
    });

    it('should rollback if remove fails', async () => {
      utilsServiceMock.waitForRequestCompletion.mockRejectedValue(new Error('fail'));
      (utilsModule.waitForRequestCompletion as unknown as jest.SpyInstance).mockRejectedValue(
        new Error('fail')
      );

      mockResource(store.removeGameFromLibraryResource);
      (store.removeGameFromLibraryResource as any).error = () => new Error('fail');

      const initialLibrary = store.library();

      const result = await store.removeGameFromLibrary(sampleGame.id);

      expect(result).toBe(false);
      expect(store.library()).toEqual(initialLibrary);
    });
  });
});
