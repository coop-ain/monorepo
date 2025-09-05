import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Confirmation, ConfirmationService, MessageService } from 'primeng/api';
import { BreakpointObserver } from '@angular/cdk/layout';
import { of } from 'rxjs';
import { UtilsService, waitForRequestCompletion } from './utils.service';
import { LanguageService } from './language.service';

describe('UtilsService', () => {
  let service: UtilsService;
  let router: jest.Mocked<Router>;
  let messageService: jest.Mocked<MessageService>;
  let confirmationService: jest.Mocked<ConfirmationService>;
  let languageService: jest.Mocked<LanguageService>;
  let breakpointObserver: jest.Mocked<BreakpointObserver>;

  beforeEach(() => {
    const routerMock = { navigate: jest.fn() };
    const messageServiceMock = { add: jest.fn() };
    const confirmationServiceMock = {
      confirm: jest.fn(),
    } as unknown as jest.Mocked<ConfirmationService>;
    const languageServiceMock = {
      buildRoute: jest.fn().mockReturnValue(['/games/123']),
      translateText: jest.fn().mockReturnValue('translated text'),
    };
    const breakpointObserverMock = {
      observe: jest.fn().mockReturnValue(of({ matches: false })),
    };

    TestBed.configureTestingModule({
      providers: [
        UtilsService,
        { provide: Router, useValue: routerMock },
        { provide: MessageService, useValue: messageServiceMock },
        { provide: ConfirmationService, useValue: confirmationServiceMock },
        { provide: LanguageService, useValue: languageServiceMock },
        { provide: BreakpointObserver, useValue: breakpointObserverMock },
      ],
    });

    service = TestBed.inject(UtilsService);
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    messageService = TestBed.inject(MessageService) as jest.Mocked<MessageService>;
    confirmationService = TestBed.inject(ConfirmationService) as jest.Mocked<ConfirmationService>;
    languageService = TestBed.inject(LanguageService) as jest.Mocked<LanguageService>;
    breakpointObserver = TestBed.inject(BreakpointObserver) as jest.Mocked<BreakpointObserver>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('goToGameDetail', () => {
    it('should navigate to game detail page when gameId is provided', () => {
      service.goToGameDetail(123);

      expect(languageService.buildRoute).toHaveBeenCalledWith(['games', '123']);
      expect(router.navigate).toHaveBeenCalledWith(['/games/123']);
    });

    it('should not navigate when gameId is 0', () => {
      service.goToGameDetail(0);

      expect(languageService.buildRoute).not.toHaveBeenCalled();
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should not navigate when gameId is null', () => {
      service.goToGameDetail(null as any);

      expect(languageService.buildRoute).not.toHaveBeenCalled();
      expect(router.navigate).not.toHaveBeenCalled();
    });
  });

  describe('translate', () => {
    it('should call languageService translateText with key', () => {
      const result = service.translate('test.key');

      expect(languageService.translateText).toHaveBeenCalledWith('test.key', undefined);
      expect(result).toBe('translated text');
    });

    it('should call languageService translateText with key and params', () => {
      const params = { name: 'John' };
      const result = service.translate('test.key', params);

      expect(languageService.translateText).toHaveBeenCalledWith('test.key', params);
      expect(result).toBe('translated text');
    });
  });

  describe('scrollToTop', () => {
    it('should scroll to top when element exists', () => {
      const mockElement = { scrollTop: 100 };
      jest.spyOn(document, 'getElementById').mockReturnValue(mockElement as any);

      service.scrollToTop();

      expect(document.getElementById).toHaveBeenCalledWith('scroll-container');
      expect(mockElement.scrollTop).toBe(10);
    });

    it('should not throw error when element does not exist', () => {
      jest.spyOn(document, 'getElementById').mockReturnValue(null);

      expect(() => service.scrollToTop()).not.toThrow();
      expect(document.getElementById).toHaveBeenCalledWith('scroll-container');
    });
  });

  describe('showUserConnectedOnlyToast', () => {
    it('should add warning toast with correct configuration', () => {
      languageService.translateText
        .mockReturnValueOnce('Warning')
        .mockReturnValueOnce('Only for connected users');

      service.showUserConnectedOnlyToast();

      expect(messageService.add).toHaveBeenCalledWith({
        severity: 'warn',
        summary: 'Warning',
        detail: 'Only for connected users',
        life: 3000,
      });
    });
  });

  describe('showErrorToast', () => {
    it('should add error toast with correct configuration', () => {
      languageService.translateText.mockReturnValue('Error');

      service.showErrorToast('Test error message', true);

      expect(messageService.add).toHaveBeenCalledWith({
        severity: 'error',
        summary: 'Error',
        detail: 'Test error message',
        sticky: true,
      });
    });
    it('should add error non sticky by default', () => {
      languageService.translateText.mockReturnValue('Error');

      service.showErrorToast('Test error message');

      expect(messageService.add).toHaveBeenCalledWith({
        severity: 'error',
        summary: 'Error',
        detail: 'Test error message',
        sticky: false,
      });
    });
  });

  describe('showSuccessToast', () => {
    it('should add success toast with correct configuration', () => {
      languageService.translateText.mockReturnValue('Success');

      service.showSuccessToast('Test success message');

      expect(messageService.add).toHaveBeenCalledWith({
        severity: 'success',
        summary: 'Success',
        detail: 'Test success message',
        life: 3000,
      });
    });
  });

  describe('showInfoToast', () => {
    it('should add info toast with correct configuration', () => {
      languageService.translateText.mockReturnValue('Info');

      service.showInfoToast('Test info message');

      expect(messageService.add).toHaveBeenCalledWith({
        severity: 'info',
        summary: 'Info',
        detail: 'Test info message',
        life: 3000,
      });
    });
  });

  describe('showConfirmDialog', () => {
    it('should call confirmationService.confirm with correct configuration', () => {
      languageService.translateText
        .mockReturnValueOnce('Confirm')
        .mockReturnValueOnce('Yes')
        .mockReturnValueOnce('No');

      service.showConfirmDialog('Test confirm message');

      expect(confirmationService.confirm).toHaveBeenCalledWith({
        key: 'confirm',
        message: 'Test confirm message',
        header: 'Confirm',
        icon: 'pi pi-exclamation-triangle',
        acceptLabel: 'Yes',
        rejectLabel: 'No',
        acceptButtonStyleClass: 'p-button-primary',
        rejectButtonStyleClass: 'p-button-secondary',
        accept: expect.any(Function),
        reject: expect.any(Function),
      });
    });

    it('should resolve Promise with true when accept is called', async () => {
      languageService.translateText.mockReturnValue('Confirm');

      // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
      let acceptCallback: Function | undefined;

      confirmationService.confirm.mockImplementation((config: Confirmation) => {
        acceptCallback = config.accept;
        return confirmationService;
      });

      const promise = service.showConfirmDialog('Test message');

      if (acceptCallback) {
        (acceptCallback as () => void)();
      }

      const result = await promise;
      expect(result).toBe(true);
    });

    it('should resolve Promise with false when reject is called', async () => {
      languageService.translateText.mockReturnValue('Confirm');

      // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
      let rejectCallback: Function | undefined;

      confirmationService.confirm.mockImplementation((config: Confirmation) => {
        rejectCallback = config.reject;
        return confirmationService;
      });

      const promise = service.showConfirmDialog('Test message');

      if (rejectCallback) {
        (rejectCallback as () => void)();
      }

      const result = await promise;
      expect(result).toBe(false);
    });

    it('should use custom header and icon when provided', () => {
      languageService.translateText.mockReturnValueOnce('Yes').mockReturnValueOnce('No');

      service.showConfirmDialog('Test message', 'Custom Header', 'pi pi-warning');

      expect(confirmationService.confirm).toHaveBeenCalledWith({
        key: 'confirm',
        message: 'Test message',
        header: 'Custom Header',
        icon: 'pi pi-warning',
        acceptLabel: 'Yes',
        rejectLabel: 'No',
        acceptButtonStyleClass: 'p-button-primary',
        rejectButtonStyleClass: 'p-button-secondary',
        accept: expect.any(Function),
        reject: expect.any(Function),
      });
    });
  });

  describe('isMobile signal', () => {
    it('should initialize with false as default value', () => {
      expect(service.isMobile()).toBe(false);
    });

    it('should observe breakpoint changes', () => {
      expect(breakpointObserver.observe).toHaveBeenCalledWith('(max-width: 1023px)');
    });
  });
});

describe('waitForRequestCompletion', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should resolve when resource is not loading and has no error', async () => {
    const mockResource = {
      isLoading: jest.fn().mockReturnValue(false),
      error: jest.fn().mockReturnValue(null),
    };
    const resourceGetter = jest.fn().mockReturnValue(mockResource);

    const promise = waitForRequestCompletion(resourceGetter);
    jest.runAllTimers();

    await expect(promise).resolves.toBeUndefined();
    expect(mockResource.isLoading).toHaveBeenCalled();
    expect(mockResource.error).toHaveBeenCalled();
  });

  it('should reject when resource has error', async () => {
    const error = new Error('Test error');
    const mockResource = {
      isLoading: jest.fn().mockReturnValue(false),
      error: jest.fn().mockReturnValue(error),
    };
    const resourceGetter = jest.fn().mockReturnValue(mockResource);

    const promise = waitForRequestCompletion(resourceGetter);
    jest.runAllTimers();

    await expect(promise).rejects.toBe(error);
  });

  it('should wait and retry when resource is loading', async () => {
    const mockResource = {
      isLoading: jest
        .fn()
        .mockReturnValueOnce(true)
        .mockReturnValueOnce(true)
        .mockReturnValueOnce(false),
      error: jest.fn().mockReturnValue(null),
    };
    const resourceGetter = jest.fn().mockReturnValue(mockResource);

    const promise = waitForRequestCompletion(resourceGetter);
    jest.runAllTimers();

    await expect(promise).resolves.toBeUndefined();
    expect(mockResource.isLoading).toHaveBeenCalledTimes(3);
  });
});
