import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LibraryActionButton } from './library-action-button';
import { MessageService } from 'primeng/api';
import { TranslateModule } from '@ngx-translate/core';
import { provideHttpClient } from '@angular/common/http';

describe('LibraryActionButton', () => {
  let component: LibraryActionButton;
  let fixture: ComponentFixture<LibraryActionButton>;

  // Mocks
  const mockUserStore = {
    addGameToLibrary: jest.fn(),
    removeGameFromLibrary: jest.fn(),
    isAddGameLoading: jest.fn(),
  };

  const mockAuthStore = {
    isAuthenticated: jest.fn(),
  };

  const mockMessageService = {
    add: jest.fn(),
  };

  const mockUtilsService = {
    translate: jest.fn((key: string) => key),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LibraryActionButton, TranslateModule.forRoot()],
      providers: [
        provideHttpClient(),
        { provide: MessageService, useValue: mockMessageService },
        { provide: 'UserStore', useValue: mockUserStore },
        { provide: 'AuthStore', useValue: mockAuthStore },
        { provide: 'UtilsService', useValue: mockUtilsService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LibraryActionButton);
    component = fixture.componentInstance;

    // Mock le inject manuellement (car inject() dans le composant)
    (component as any).userStore = mockUserStore;
    (component as any).authStore = mockAuthStore;
    (component as any).toast = mockMessageService;
    (component as any).utils = mockUtilsService;

    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges', () => {
    it('sets isGameFavorite when game changes', () => {
      component.ngOnChanges({
        game: {
          currentValue: { isInUserLibrary: true } as any,
          previousValue: null,
          firstChange: true,
          isFirstChange: () => true,
        },
      });
      expect(component.isGameFavorite()).toBe(true);

      component.ngOnChanges({
        game: {
          currentValue: { isInUserLibrary: false } as any,
          previousValue: null,
          firstChange: false,
          isFirstChange: () => false,
        },
      });
      expect(component.isGameFavorite()).toBe(false);
    });
  });

  describe('onToggleFavorite', () => {
    const fakeGame = { id: '123', isInUserLibrary: false };

    beforeEach(() => {
      component.game = fakeGame as any;
    });

    it('shows warning toast if user not authenticated', () => {
      mockAuthStore.isAuthenticated.mockReturnValue(false);

      const event = {
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as any;

      component.onToggleFavorite(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(event.stopPropagation).toHaveBeenCalled();

      expect(mockMessageService.add).toHaveBeenCalledWith({
        severity: 'warn',
        summary: 'dev.warn',
        detail: 'auth.onlyForConnected',
        life: 3000,
      });
      expect(component.isGameFavorite()).toBe(false);
    });

    it('adds game to library if not favorite and user authenticated', async () => {
      mockAuthStore.isAuthenticated.mockReturnValue(true);
      component.isGameFavorite.set(false);
      mockUserStore.addGameToLibrary.mockResolvedValue(true);

      const event = {
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as any;

      await component.onToggleFavorite(event);

      expect(component.isGameFavorite()).toBe(true);
      expect(mockUserStore.addGameToLibrary).toHaveBeenCalledWith(fakeGame);
    });

    it('reverts isGameFavorite if addGameToLibrary fails', async () => {
      mockAuthStore.isAuthenticated.mockReturnValue(true);
      component.isGameFavorite.set(false);
      mockUserStore.addGameToLibrary.mockResolvedValue(false);

      const event = {
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as any;

      await component.onToggleFavorite(event);

      expect(component.isGameFavorite()).toBe(false);
    });

    it('removes game from library if favorite and user authenticated', async () => {
      mockAuthStore.isAuthenticated.mockReturnValue(true);
      component.isGameFavorite.set(true);
      mockUserStore.removeGameFromLibrary.mockResolvedValue(true);

      const event = {
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as any;

      await component.onToggleFavorite(event);

      expect(component.isGameFavorite()).toBe(false);
      expect(mockUserStore.removeGameFromLibrary).toHaveBeenCalledWith(fakeGame.id);
    });

    it('reverts isGameFavorite if removeGameFromLibrary fails', async () => {
      mockAuthStore.isAuthenticated.mockReturnValue(true);
      component.isGameFavorite.set(true);
      mockUserStore.removeGameFromLibrary.mockResolvedValue(false);

      const event = {
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as any;

      await component.onToggleFavorite(event);

      expect(component.isGameFavorite()).toBe(true);
    });

    it('does nothing if no game set', () => {
      component.game = null;

      const event = {
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as any;

      component.onToggleFavorite(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(event.stopPropagation).toHaveBeenCalled();
      // Pas d'appel à userStore ni toast
      expect(mockUserStore.addGameToLibrary).not.toHaveBeenCalled();
      expect(mockUserStore.removeGameFromLibrary).not.toHaveBeenCalled();
      expect(mockMessageService.add).not.toHaveBeenCalled();
    });
  });

  describe('getAddLibraryIcon', () => {
    it('returns spinner icon when loading', () => {
      mockUserStore.isAddGameLoading.mockReturnValue(true);
      expect(component.getAddLibraryIcon()).toBe('pi pi-spin pi-spinner');
    });

    it('returns filled bookmark if favorite', () => {
      mockUserStore.isAddGameLoading.mockReturnValue(false);
      component.isGameFavorite.set(true);
      expect(component.getAddLibraryIcon()).toBe('pi pi-bookmark-fill');
    });

    it('returns bookmark if not favorite', () => {
      mockUserStore.isAddGameLoading.mockReturnValue(false);
      component.isGameFavorite.set(false);
      expect(component.getAddLibraryIcon()).toBe('pi pi-bookmark');
    });
  });

  describe('getLabel and getAriaLabel', () => {
    it('returns remove label and aria if favorite', () => {
      component.isGameFavorite.set(true);
      expect(component.getLabel()).toBe('library.remove.text');
      expect(component.getAriaLabel()).toBe('library.remove.aria');
    });

    it('returns add label and aria if not favorite', () => {
      component.isGameFavorite.set(false);
      expect(component.getLabel()).toBe('library.add.text');
      expect(component.getAriaLabel()).toBe('library.add.aria');
    });
  });
});
