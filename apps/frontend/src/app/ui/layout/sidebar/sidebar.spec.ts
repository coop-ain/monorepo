import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Sidebar } from './sidebar';
import { TranslateModule } from '@ngx-translate/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { ConfirmationService, MessageService } from 'primeng/api';
import { AuthStore } from '@frontend/src/app/features/authentication/stores/auth.store';

describe('Sidebar', () => {
  let component: Sidebar;
  let fixture: ComponentFixture<Sidebar>;
  let mockAuthStore: jest.Mocked<AuthStore>;
  let mockMessageService: jest.Mocked<MessageService>;

  beforeEach(async () => {
    mockAuthStore = {
      logout: jest.fn().mockResolvedValue(void 0),
      isAuthenticated: jest.fn(),
    } as any;
    mockMessageService = { add: jest.fn() } as any;
    await TestBed.configureTestingModule({
      imports: [Sidebar, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        MessageService,
        ConfirmationService,
        { provide: AuthStore, useValue: mockAuthStore },
        { provide: MessageService, useValue: mockMessageService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Sidebar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should logout and show toast', async () => {
    await component.logout();

    expect(mockAuthStore.logout).toHaveBeenCalled();
    expect(mockMessageService.add).toHaveBeenCalled();
  });
});
