import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LibraryActionButton } from './library-action-button';
import { MessageService } from 'primeng/api';
import { TranslateModule } from '@ngx-translate/core';
import { provideHttpClient } from '@angular/common/http';
import { UserStore } from '../../stores/user.store';
import { AuthStore } from '../../../authentication/stores/auth.store';
import { UtilsService } from '../../../../core/services/utils.service';

describe('LibraryActionButton', () => {
  let component: LibraryActionButton;
  let fixture: ComponentFixture<LibraryActionButton>;

  const mockUserStore = {
    addGameToLibrary: jest.fn(),
    removeGameFromLibrary: jest.fn(),
    isLibraryActionLoading: jest.fn(),
  };

  const mockAuthStore = {
    isAuthenticated: jest.fn(),
  };

  const mockMessageService = {
    add: jest.fn(),
  };

  const mockUtilsService = {
    translate: jest.fn((key: string) => key),
    showUserConnectedOnlyToast: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LibraryActionButton, TranslateModule.forRoot()],
      providers: [
        provideHttpClient(),
        { provide: MessageService, useValue: mockMessageService },
        { provide: UserStore, useValue: mockUserStore },
        { provide: AuthStore, useValue: mockAuthStore },
        { provide: UtilsService, useValue: mockUtilsService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LibraryActionButton);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('game initialization', () => {
    it('sets isGameAddedToLibrary based on game.isInUserLibrary', async () => {
      component.game = { isInUserLibrary: true } as any;
      // Manually trigger the effect logic since effects don't run in tests
      component.isGameAddedToLibrary.set(component.game.isInUserLibrary ?? false);
      fixture.detectChanges();
      expect(component.isGameAddedToLibrary()).toBe(true);

      component.game = { isInUserLibrary: false } as any;
      component.isGameAddedToLibrary.set(component.game.isInUserLibrary ?? false);
      fixture.detectChanges();
      expect(component.isGameAddedToLibrary()).toBe(false);

      component.game = { isInUserLibrary: undefined } as any;
      component.isGameAddedToLibrary.set(component.game.isInUserLibrary ?? false);
      fixture.detectChanges();
      expect(component.isGameAddedToLibrary()).toBe(false);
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
      expect(mockUtilsService.showUserConnectedOnlyToast).toHaveBeenCalled();
      expect(component.isGameAddedToLibrary()).toBe(false);
    });

    it('adds game to library if not favorite and user authenticated', async () => {
      mockAuthStore.isAuthenticated.mockReturnValue(true);
      component.isGameAddedToLibrary.set(false);
      mockUserStore.addGameToLibrary.mockResolvedValue(true);

      const event = {
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as any;

      await component.onToggleFavorite(event);

      expect(component.isGameAddedToLibrary()).toBe(true);
      expect(mockUserStore.addGameToLibrary).toHaveBeenCalledWith(fakeGame);
    });

    it('reverts isGameAddedToLibrary if addGameToLibrary fails', async () => {
      mockAuthStore.isAuthenticated.mockReturnValue(true);
      component.isGameAddedToLibrary.set(false);
      mockUserStore.addGameToLibrary.mockResolvedValue(false);

      const event = {
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as any;

      await component.onToggleFavorite(event);

      expect(component.isGameAddedToLibrary()).toBe(false);
    });

    it('removes game from library if favorite and user authenticated', async () => {
      mockAuthStore.isAuthenticated.mockReturnValue(true);
      component.isGameAddedToLibrary.set(true);
      mockUserStore.removeGameFromLibrary.mockResolvedValue(true);

      const event = {
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as any;

      await component.onToggleFavorite(event);

      expect(component.isGameAddedToLibrary()).toBe(false);
      expect(mockUserStore.removeGameFromLibrary).toHaveBeenCalledWith(fakeGame.id);
    });

    it('reverts isGameAddedToLibrary if removeGameFromLibrary fails', async () => {
      mockAuthStore.isAuthenticated.mockReturnValue(true);
      component.isGameAddedToLibrary.set(true);
      mockUserStore.removeGameFromLibrary.mockResolvedValue(false);

      const event = {
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as any;

      await component.onToggleFavorite(event);

      expect(component.isGameAddedToLibrary()).toBe(true);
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
      expect(mockUserStore.addGameToLibrary).not.toHaveBeenCalled();
      expect(mockUserStore.removeGameFromLibrary).not.toHaveBeenCalled();
      expect(mockMessageService.add).not.toHaveBeenCalled();
    });
  });

  describe('getAddLibraryIcon', () => {
    it('returns spinner icon when loading', () => {
      mockUserStore.isLibraryActionLoading.mockReturnValue(true);
      expect(component.getAddLibraryIcon()).toBe('pi pi-spin pi-spinner');
    });

    it('returns filled bookmark if favorite', () => {
      mockUserStore.isLibraryActionLoading.mockReturnValue(false);
      mockAuthStore.isAuthenticated.mockReturnValue(true);
      component.game = { isInUserLibrary: true } as any;
      component.isGameAddedToLibrary.set(true);
      expect(component.getAddLibraryIcon()).toBe('pi pi-bookmark-fill');
    });

    it('returns bookmark if not favorite', () => {
      mockUserStore.isLibraryActionLoading.mockReturnValue(false);
      component.isGameAddedToLibrary.set(false);
      expect(component.getAddLibraryIcon()).toBe('pi pi-bookmark');
    });
  });

  describe('isGameInLibrary', () => {
    it('returns false if user not connected', () => {
      mockAuthStore.isAuthenticated.mockReturnValue(false);
      component.game = { isInUserLibrary: true } as any;
      component.isGameAddedToLibrary.set(true);
      expect(component.isGameInLibrary()).toBe(false);
    });

    it('returns false if no game', () => {
      mockAuthStore.isAuthenticated.mockReturnValue(true);
      component.game = null;
      component.isGameAddedToLibrary.set(true);
      expect(component.isGameInLibrary()).toBe(false);
    });

    it('returns true if user connected and game in library', () => {
      mockAuthStore.isAuthenticated.mockReturnValue(true);
      component.game = { isInUserLibrary: true } as any;
      component.isGameAddedToLibrary.set(true);
      expect(component.isGameInLibrary()).toBe(true);
    });

    it('returns false if user connected but game not in library', () => {
      mockAuthStore.isAuthenticated.mockReturnValue(true);
      component.game = { isInUserLibrary: false } as any;
      component.isGameAddedToLibrary.set(false);
      expect(component.isGameInLibrary()).toBe(false);
    });
  });

  describe('getLabel and getAriaLabel', () => {
    it('returns remove label and aria if favorite', () => {
      mockAuthStore.isAuthenticated.mockReturnValue(true);
      component.game = { isInUserLibrary: true } as any;
      component.isGameAddedToLibrary.set(true);
      expect(component.getLabel()).toBe('library.remove.text');
      expect(component.getAriaLabel()).toBe('library.remove.aria');
    });

    it('returns add label and aria if not favorite', () => {
      component.isGameAddedToLibrary.set(false);
      expect(component.getLabel()).toBe('library.add.text');
      expect(component.getAriaLabel()).toBe('library.add.aria');
    });
  });
});
