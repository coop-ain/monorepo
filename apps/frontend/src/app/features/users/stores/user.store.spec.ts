import { TestBed } from '@angular/core/testing';
import { UserStore } from './user.store';
import { AuthStore } from '../../authentication/stores/auth.store';
import { IGameLight } from '@shared/src';
import { computed, signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { waitForRequestCompletion } from '@frontend/src/app/features/announcement/components/create-announcement/create-announcement-dialog';

describe('UserStore', () => {
  let store: UserStore;
  const mockUser = signal(null);
  const authStoreMock = {
    user: computed(() => mockUser()),
    isAuthenticated: computed(() => !!mockUser()),
  };

  const sampleGame: IGameLight = { id: 'game1', name: 'Game One' } as any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [waitForRequestCompletion],
      providers: [UserStore, { provide: AuthStore, useValue: authStoreMock }, provideHttpClient()],
    });

    store = TestBed.inject(UserStore);
  });

  it('should be created', () => {
    expect(store).toBeTruthy();
  });

  describe('addGameToLibrary', () => {
    it('should add a game successfully', async () => {
      // Simuler la ressource HTTP réussie
      jest.spyOn(store.addGameToLibraryResource, 'reload').mockImplementation(() => true);

      jest.spyOn(store.addGameToLibraryResource, 'error').mockReturnValue(undefined);
      jest.spyOn(store.addGameToLibraryResource, 'isLoading').mockReturnValue(false);

      const initialTotal = store.library().total;

      const result = await store.addGameToLibrary(sampleGame);

      expect(result).toBe(true);
      expect(store.library().data).toContainEqual(sampleGame);
      expect(store.library().total).toBe(initialTotal + 1);
    });

    it('should rollback if add fails', async () => {
      jest.spyOn(store.addGameToLibraryResource, 'reload').mockImplementation(() => true);
      jest.spyOn(store.addGameToLibraryResource, 'error').mockReturnValue(new Error('fail'));
      jest.spyOn(store.addGameToLibraryResource, 'isLoading').mockReturnValue(false);

      const initialLibrary = store.library();

      const result = await store.addGameToLibrary(sampleGame);

      expect(result).toBe(false);
      expect(store.library()).toEqual(initialLibrary);
    });
  });

  describe('removeGameFromLibrary', () => {
    beforeEach(() => {
      // Pré-remplir la bibliothèque pour test remove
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

    it('should remove a game successfully', async () => {
      jest.spyOn(store.addGameToLibraryResource, 'reload').mockImplementation(() => true);

      jest.spyOn(store.removeGameFromLibraryResource, 'error').mockReturnValue(undefined);
      jest.spyOn(store.removeGameFromLibraryResource, 'isLoading').mockReturnValue(false);

      const initialTotal = store.library().total;

      const result = await store.removeGameFromLibrary(sampleGame.id);

      expect(result).toBe(true);
      expect(store.library().data.find(g => g.id === sampleGame.id)).toBeUndefined();
      expect(store.library().total).toBe(initialTotal - 1);
    });

    it('should rollback if remove fails', async () => {
      jest.spyOn(store.addGameToLibraryResource, 'reload').mockImplementation(() => true);

      jest.spyOn(store.removeGameFromLibraryResource, 'error').mockReturnValue(new Error('fail'));
      jest.spyOn(store.removeGameFromLibraryResource, 'isLoading').mockReturnValue(false);

      const initialLibrary = store.library();

      const result = await store.removeGameFromLibrary(sampleGame.id);

      expect(result).toBe(false);
      expect(store.library()).toEqual(initialLibrary);
    });
  });

  describe('waitForRequestCompletion', () => {
    it('should resolve when isLoading false and no error', async () => {
      const resourceMock = {
        isLoading: jest.fn(() => false),
        error: jest.fn(() => undefined),
      };
      await expect(store['waitForRequestCompletion'](() => resourceMock)).resolves.toBeUndefined();
    });

    it('should reject when isLoading false but has error', async () => {
      const resourceMock = {
        isLoading: jest.fn(() => false),
        error: jest.fn(() => new Error('fail')),
      };
      await expect(store['waitForRequestCompletion'](() => resourceMock)).rejects.toThrow('fail');
    });

    it('should poll until isLoading is false', async () => {
      let callCount = 0;
      const resourceMock = {
        isLoading: jest.fn(() => {
          callCount++;
          return callCount < 3;
        }),
        error: jest.fn(() => undefined),
      };
      jest.useFakeTimers();

      const promise = store['waitForRequestCompletion'](() => resourceMock);

      // Avancer le timer 3 fois pour sortir de la boucle
      jest.advanceTimersByTime(50);
      jest.advanceTimersByTime(50);
      jest.advanceTimersByTime(50);

      await expect(promise).resolves.toBeUndefined();

      jest.useRealTimers();
    });
  });
});
