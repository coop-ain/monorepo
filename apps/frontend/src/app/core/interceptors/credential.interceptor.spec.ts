import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { credentialsInterceptor } from './credentials.interceptor';

describe('credentialsInterceptor', () => {
  let httpClient: HttpClient;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([credentialsInterceptor])),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    httpClient = TestBed.inject(HttpClient);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should add withCredentials: true to GET requests', () => {
    httpClient.get('/api/test').subscribe();

    const req = httpTestingController.expectOne('/api/test');
    expect(req.request.withCredentials).toBe(true);
    expect(req.request.method).toBe('GET');

    req.flush({ message: 'success' });
  });

  it('should add withCredentials: true to POST requests', () => {
    const testData = { name: 'John' };

    httpClient.post('/api/users', testData).subscribe();

    const req = httpTestingController.expectOne('/api/users');
    expect(req.request.withCredentials).toBe(true);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(testData);

    req.flush({ id: 1, ...testData });
  });

  it('should preserve request headers while adding withCredentials', () => {
    const headers = { 'Content-Type': 'application/json', Authorization: 'Bearer token' };

    httpClient.get('/api/protected', { headers }).subscribe();

    const req = httpTestingController.expectOne('/api/protected');
    expect(req.request.withCredentials).toBe(true);
    expect(req.request.headers.get('Content-Type')).toBe('application/json');
    expect(req.request.headers.get('Authorization')).toBe('Bearer token');

    req.flush({ data: 'protected data' });
  });

  it('should add withCredentials to PUT requests', () => {
    const updateData = { id: 1, name: 'Jane' };

    httpClient.put('/api/users/1', updateData).subscribe();

    const req = httpTestingController.expectOne('/api/users/1');
    expect(req.request.withCredentials).toBe(true);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updateData);

    req.flush(updateData);
  });

  it('should add withCredentials to DELETE requests', () => {
    httpClient.delete('/api/users/1').subscribe();

    const req = httpTestingController.expectOne('/api/users/1');
    expect(req.request.withCredentials).toBe(true);
    expect(req.request.method).toBe('DELETE');

    req.flush({});
  });
});
