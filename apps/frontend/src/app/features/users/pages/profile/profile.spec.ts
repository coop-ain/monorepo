import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Profile } from './profile';
import { AuthStore } from '../../../authentication/stores/auth.store';
import { UtilsService } from '../../../../core/services/utils.service';
import { LanguageService } from '../../../../core/services/language.service';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

describe('Profile', () => {
  let component: Profile;
  let fixture: ComponentFixture<Profile>;

  const authStoreMock: Partial<AuthStore> = {
    user: signal({
      id: '1',
      discordId: 'xxx',
      username: 'test',
      email: 'test@test.com',
      displayName: 'Test User',
      description: 'desc',
      isStreamer: true,
    }),
    updateProfile: jest.fn(),
    deleteAccount: jest.fn(),
  };

  const utilsMock: Partial<UtilsService> = {
    translate: jest.fn((k: string) => k),
    showSuccessToast: jest.fn(),
    showErrorToast: jest.fn(),
    showConfirmDialog: jest.fn(),
  };

  const routerMock: Partial<Router> = {
    navigate: jest.fn(),
  };

  const languageServiceMock: Partial<LanguageService> = {
    buildRoute: (args: string[]) => args,
  };

  const httpMock: Partial<HttpClient> = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Profile, TranslateModule.forRoot()],
      providers: [
        { provide: AuthStore, useValue: authStoreMock },
        { provide: UtilsService, useValue: utilsMock },
        { provide: Router, useValue: routerMock },
        { provide: LanguageService, useValue: languageServiceMock },
        { provide: HttpClient, useValue: httpMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Profile);
    component = fixture.componentInstance;
    fixture.detectChanges();

    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should save profile successfully', async () => {
    (authStoreMock.updateProfile as jest.Mock).mockResolvedValueOnce(true);

    await component.saveProfile();

    expect(authStoreMock.updateProfile).toHaveBeenCalled();
    expect(utilsMock.showSuccessToast).toHaveBeenCalled();
    expect(component.isEditMode()).toBe(false);
  });

  it('should show error toast if saveProfile fails', async () => {
    (authStoreMock.updateProfile as jest.Mock).mockRejectedValueOnce(new Error('fail'));

    await component.saveProfile();

    expect(utilsMock.showErrorToast).toHaveBeenCalled();
  });

  it('should export data successfully', async () => {
    (httpMock.get as jest.Mock).mockReturnValue(of({ foo: 'bar' }));

    const clickSpy = jest.fn();
    const createElSpy = jest
      .spyOn(document, 'createElement')
      .mockReturnValueOnce({ click: clickSpy } as any);

    await component.exportData();

    expect(httpMock.get).toHaveBeenCalled();
    expect(clickSpy).toHaveBeenCalled();
    expect(utilsMock.showSuccessToast).toHaveBeenCalled();

    createElSpy.mockRestore();
  });

  it('should show error toast if export fails', async () => {
    (httpMock.get as jest.Mock).mockReturnValue(throwError(() => new Error('fail')));

    const createElSpy = jest
      .spyOn(document, 'createElement')
      .mockReturnValueOnce({ click: jest.fn() } as any);

    await component.exportData();

    expect(utilsMock.showErrorToast).toHaveBeenCalled();

    createElSpy.mockRestore();
  });
  describe('deleteAccount', () => {
    it('should delete account if confirmed', async () => {
      (utilsMock.showConfirmDialog as jest.Mock).mockResolvedValue(true);
      (authStoreMock.deleteAccount as jest.Mock).mockResolvedValue(true);

      await component.deleteAccount();

      expect(utilsMock.showConfirmDialog).toHaveBeenCalled();
      expect(authStoreMock.deleteAccount).toHaveBeenCalled();
      expect(utilsMock.showSuccessToast).toHaveBeenCalled();
      expect(routerMock.navigate).toHaveBeenCalledWith(['home']);
    });

    it('should not delete account if not confirmed', async () => {
      (utilsMock.showConfirmDialog as jest.Mock).mockResolvedValue(false);

      await component.deleteAccount();

      expect(authStoreMock.deleteAccount).not.toHaveBeenCalled();
      expect(utilsMock.showSuccessToast).not.toHaveBeenCalled();
    });

    it('should show error toast if deletion fails', async () => {
      (utilsMock.showConfirmDialog as jest.Mock).mockResolvedValue(true);
      (authStoreMock.deleteAccount as jest.Mock).mockRejectedValue(new Error('fail'));

      await component.deleteAccount();

      expect(utilsMock.showErrorToast).toHaveBeenCalled();
    });
  });
  describe('toggleEditMode', () => {
    it('should enable edit mode when initially false', () => {
      component.isEditMode.set(false);
      const patchSpy = jest.spyOn(component.profileForm, 'patchValue');

      component.toggleEditMode();

      expect(component.isEditMode()).toBe(true);
      expect(patchSpy).not.toHaveBeenCalled();
    });

    it('should reset form and disable edit mode when initially true', () => {
      component.isEditMode.set(true);
      const patchSpy = jest.spyOn(component.profileForm, 'patchValue');

      component.toggleEditMode();

      expect(component.isEditMode()).toBe(false);
      expect(patchSpy).toHaveBeenCalledWith({
        description: 'desc',
        isStreamer: true,
      });
    });
  });
});
