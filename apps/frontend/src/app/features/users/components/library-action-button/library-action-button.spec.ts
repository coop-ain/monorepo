import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LibraryActionButton } from './library-action-button';
import { MessageService } from 'primeng/api';
import { TranslateModule } from '@ngx-translate/core';
import { provideHttpClient } from '@angular/common/http';
import { UserStore } from '../../stores/user.store';
import { AuthStore } from '../../../authentication/stores/auth.store';
import { UtilsService } from '../../../../core/services/utils.service';
import { signal } from '@angular/core';

describe('LibraryActionButton', () => {
  let component: LibraryActionButton;
  let fixture: ComponentFixture<LibraryActionButton>;

  const isAuthenticatedSig = signal(false);
  const isLibraryActionLoadingSig = signal(false);

  const mockUserStore = {
    addGameToLibrary: jest.fn(),
    removeGameFromLibrary: jest.fn(),
    isLibraryActionLoading: () => isLibraryActionLoadingSig(),
  };

  const mockAuthStore = {
    isAuthenticated: () => isAuthenticatedSig(),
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
    fixture.componentRef.setInput('game', { id: '123', isInUserLibrary: false });
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
    isAuthenticatedSig.set(false);
    isLibraryActionLoadingSig.set(false);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('game initialization', () => {
    it('sets isGameAddedToLibrary based on game.isInUserLibrary', async () => {
      fixture.componentRef.setInput('game', { isInUserLibrary: true });
      fixture.detectChanges();
      expect(component.isGameAddedToLibrary()).toBe(true);

      fixture.componentRef.setInput('game', { isInUserLibrary: false });
      fixture.detectChanges();
      expect(component.isGameAddedToLibrary()).toBe(false);

      fixture.componentRef.setInput('game', { isInUserLibrary: undefined });
      fixture.detectChanges();
      expect(component.isGameAddedToLibrary()).toBe(false);

      fixture.componentRef.setInput('game', null);
      fixture.detectChanges();
      expect(component.isGameAddedToLibrary()).toBe(false);
    });
  });

  describe('onToggleFavorite', () => {
    const fakeGame = { id: '123', isInUserLibrary: false };

    beforeEach(() => {
      fixture.componentRef.setInput('game', fakeGame);
      fixture.detectChanges();
    });

    it('shows warning toast if user not authenticated', () => {
      isAuthenticatedSig.set(false);
      fixture.detectChanges();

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
      isAuthenticatedSig.set(true);
      component.isGameAddedToLibrary.set(false);
      fixture.detectChanges();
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
      isAuthenticatedSig.set(true);
      fixture.detectChanges();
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
      isAuthenticatedSig.set(true);
      fixture.detectChanges();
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
      isAuthenticatedSig.set(true);
      fixture.detectChanges();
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
      fixture.componentRef.setInput('game', null);
      fixture.detectChanges();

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
      isLibraryActionLoadingSig.set(true);
      fixture.detectChanges();
      expect(component.getAddLibraryIcon()).toBe('pi pi-spin pi-spinner');
    });

    it('returns filled bookmark if favorite', () => {
      isLibraryActionLoadingSig.set(false);
      fixture.detectChanges();
      isAuthenticatedSig.set(true);
      fixture.detectChanges();
      fixture.componentRef.setInput('game', { isInUserLibrary: true });
      component.isGameAddedToLibrary.set(true);
      fixture.detectChanges();
      expect(component.getAddLibraryIcon()).toBe('pi pi-bookmark-fill');
    });

    it('returns bookmark if not favorite', () => {
      isLibraryActionLoadingSig.set(false);
      fixture.detectChanges();
      component.isGameAddedToLibrary.set(false);
      expect(component.getAddLibraryIcon()).toBe('pi pi-bookmark');
    });
  });

  describe('isGameInLibrary', () => {
    it('returns false if user not connected', () => {
      isAuthenticatedSig.set(false);
      fixture.detectChanges();
      fixture.componentRef.setInput('game', { isInUserLibrary: true });
      fixture.detectChanges();
      // L'effect a mis isGameAddedToLibrary à true à cause de isInUserLibrary: true
      expect(component.isGameAddedToLibrary()).toBe(true);
      // Mais isGameInLibrary doit retourner false car l'utilisateur n'est pas connecté
      expect(component.isGameInLibrary()).toBe(false);
    });

    it('returns false if no game', () => {
      isAuthenticatedSig.set(true);
      fixture.detectChanges();
      fixture.componentRef.setInput('game', null);
      component.isGameAddedToLibrary.set(true);
      fixture.detectChanges();
      expect(component.isGameInLibrary()).toBe(false);
    });

    it('returns true if user connected and game in library', () => {
      isAuthenticatedSig.set(true);
      fixture.detectChanges();
      fixture.componentRef.setInput('game', { isInUserLibrary: true });
      component.isGameAddedToLibrary.set(true);
      fixture.detectChanges();
      expect(component.isGameInLibrary()).toBe(true);
    });

    it('returns false if user connected but game not in library', () => {
      isAuthenticatedSig.set(true);
      fixture.detectChanges();
      fixture.componentRef.setInput('game', { isInUserLibrary: false });
      component.isGameAddedToLibrary.set(false);
      fixture.detectChanges();
      expect(component.isGameInLibrary()).toBe(false);
    });
  });

  describe('getLabel and getAriaLabel', () => {
    it('returns remove label and aria if favorite', () => {
      isAuthenticatedSig.set(true);
      fixture.detectChanges();
      fixture.componentRef.setInput('game', { isInUserLibrary: true });
      component.isGameAddedToLibrary.set(true);
      fixture.detectChanges();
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
