import { TestBed } from '@angular/core/testing';
import { EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { IUser } from '@shared/src/lib/interfaces/user/user.interface';
import { AuthStore } from './auth.store';

jest.mock('../../../../environments/environment', () => ({
  env: {
    apiUrl: 'http://localhost:3000/api',
  },
}));

describe('AuthStore', () => {
  let store: AuthStore;
  let httpTestingController: HttpTestingController;
  let injector: EnvironmentInjector;

  const userMock: IUser = {
    id: '1',
    discordId: 'abc',
    username: 'tester',
    globalName: undefined,
    discriminator: undefined,
    avatarUrl: undefined,
    displayName: 'tester',
    email: 'toto@hotmail.fr',
    description: '',
    isStreamer: false,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), AuthStore],
    }).compileComponents();

    injector = TestBed.inject(EnvironmentInjector);
    httpTestingController = TestBed.inject(HttpTestingController);

    runInInjectionContext(injector, () => {
      store = TestBed.inject(AuthStore);
    });
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  describe('Initialization', () => {
    it('should initialize with default null user', () => {
      expect(store.user()).toBeNull();
      expect(store.isAuthenticated()).toBe(false);
      expect(store.isRefreshProcessing()).toBe(false);
    });
  });

  describe('loginWithDiscord', () => {
    it('should redirect to discord login URL', () => {
      const mockAssign = jest.fn();

      Object.defineProperty(window, 'location', {
        value: {
          href: '',
          assign: mockAssign,
        },
        writable: true,
      });

      store.loginWithDiscord();

      expect(window.location.href).toBe('http://localhost:3000/api/auth/discord');
    });
  });

  describe('logout', () => {
    it('should set user to null on logout success', async () => {
      const logoutPromise = store.logout();

      const req = httpTestingController.expectOne('http://localhost:3000/api/auth/logout');
      expect(req.request.method).toBe('POST');

      // 🎯 Simuler une réponse de succès
      req.flush({});

      await logoutPromise;

      expect(store.user()).toBeNull();
    });

    it('should set user to null on logout error', async () => {
      const logoutPromise = store.logout();

      const req = httpTestingController.expectOne('http://localhost:3000/api/auth/logout');

      // 🎯 Simuler une erreur
      req.error(new ProgressEvent('Network error'));

      await logoutPromise;

      expect(store.user()).toBeNull();
    });
  });

  describe('refresh', () => {
    it('should set user on successful refresh', () => {
      store.handleUnauthorized();

      const req = httpTestingController.expectOne('http://localhost:3000/api/auth/refresh');
      expect(req.request.method).toBe('POST');

      // 🎯 Simuler une réponse avec user
      req.flush(userMock);

      expect(store.user()).toEqual(userMock);
    });

    it('should set user to null on refresh failure', () => {
      store.handleUnauthorized();

      const req = httpTestingController.expectOne('http://localhost:3000/api/auth/refresh');

      // 🎯 Simuler une erreur
      req.error(new ProgressEvent('Unauthorized'));

      expect(store.user()).toBeNull();
    });
  });

  describe('httpResource behavior', () => {
    it('should not make HTTP call when refresh is processing', () => {
      store.isRefreshProcessing.set(true);

      // 🎯 Déclencher une réévaluation du httpResource via reload()
      store.userResource.reload();

      // 🎯 Aucune requête ne doit être faite car la condition empêche l'appel
      httpTestingController.expectNone('http://localhost:3000/api/users/@me');
    });
  });

  describe('computed values', () => {
    it('should update isAuthenticated when user changes', () => {
      expect(store.isAuthenticated()).toBe(false);

      store.userResource.set(userMock);

      expect(store.isAuthenticated()).toBe(true);
      expect(store.user()).toEqual(userMock);

      store.userResource.set(null);

      expect(store.isAuthenticated()).toBe(false);
      expect(store.user()).toBeNull();
    });
  });
});
