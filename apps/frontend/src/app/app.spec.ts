import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { App } from './app';
import { env } from '../environments/environment';
import { TranslateModule } from '@ngx-translate/core';

describe('App', () => {
  let httpTestingController: HttpTestingController;
  let fixture: ComponentFixture<App>;
  let component: App;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App, TranslateModule.forRoot()],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(App);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it('should have title "COOP\'AIN"', () => {
    expect(component['title']).toBe("COOP'AIN");
  });

  it('should have initial resource state', () => {
    // Tester l'état initial du resource sans déclencher de requête
    expect(component.data.isLoading()).toBe(true);
    expect(component.data.hasValue()).toBe(false);
  });

  it('should render title in template', () => {
    fixture.detectChanges();

    const req = httpTestingController.expectOne(`${env.apiUrl}/test/text`);
    req.flush('Test data');

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain("COOP'AIN");
  });

  it('should load data from API successfully', async () => {
    fixture.detectChanges();

    const req = httpTestingController.expectOne(`${env.apiUrl}/test/text`);
    expect(req.request.method).toBe('GET');
    req.flush('Hello from API test');

    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.data.hasValue()).toBe(true);
    expect(component.data.value()).toBe('Hello from API test');
  });

  it('should handle API error gracefully', async () => {
    fixture.detectChanges();

    const req = httpTestingController.expectOne(`${env.apiUrl}/test/text`);
    req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.data.hasValue()).toBe(true);
    expect(component.data.value()).toBe('Error loading data');
  });

  it('should handle network error gracefully', async () => {
    fixture.detectChanges();

    const req = httpTestingController.expectOne(`${env.apiUrl}/test/text`);
    req.error(new ProgressEvent('Network error'));

    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.data.hasValue()).toBe(true);
    expect(component.data.value()).toBe('Error loading data');
  });
});
