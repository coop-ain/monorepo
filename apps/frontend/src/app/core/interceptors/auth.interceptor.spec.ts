import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { authInterceptor } from './auth.interceptor';
import { AuthStore } from '../../features/authentication/stores/auth.store';

describe('authInterceptor', () => {
  let httpClient: HttpClient;
  let httpMock: HttpTestingController;
  let authStore: AuthStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthStore,
          useValue: {
            isRefreshProcessing: { set: jest.fn() },
            isRefreshAlreadyProcessed: { set: jest.fn() },
            handleUnauthorized: jest.fn().mockResolvedValue(undefined),
            logout: jest.fn().mockResolvedValue(undefined),
          },
        },
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    httpClient = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    authStore = TestBed.inject(AuthStore);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should call handleUnauthorized on 401 error', async () => {
    httpClient.get('/api/protected').subscribe({
      error: () => {},
    });

    const req = httpMock.expectOne('/api/protected');
    req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });

    // simulate async flush delay
    await Promise.resolve();

    // Expect the retry request after handleUnauthorized
    const retryReq = httpMock.expectOne('/api/protected');
    retryReq.flush('Success');

    expect(authStore.isRefreshProcessing.set).toHaveBeenCalledWith(true);
    expect(authStore.handleUnauthorized).toHaveBeenCalled();
    expect(authStore.isRefreshProcessing.set).toHaveBeenCalledWith(false);
    expect(authStore.isRefreshAlreadyProcessed.set).toHaveBeenCalledWith(true);
  });

  it('should call logout on 403 refresh failure', async () => {
    httpClient.get('/api/auth/refresh').subscribe({
      error: () => {},
    });

    const req = httpMock.expectOne('/api/auth/refresh');
    req.flush('Forbidden', { status: 403, statusText: 'Forbidden' });

    await Promise.resolve();

    expect(authStore.logout).toHaveBeenCalled();
  });
});
