import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Game } from './game';
import { ActivatedRoute, convertToParamMap, Router, RouterModule } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { BehaviorSubject, Subject } from 'rxjs';
import { GameStore } from '@frontend/src/app/features/games/stores/game.store';
import { UtilsService } from '@frontend/src/app/core/services/utils.service';
import { signal } from '@angular/core';
import { AuthStore } from '@frontend/src/app/features/authentication/stores/auth.store';

describe('Game', () => {
  let component: Game;
  let fixture: ComponentFixture<Game>;
  let mockGameStore: any;
  let authStore: any;
  let paramMap$: Subject<any>;
  let queryParamMap$: Subject<any>;
  let utils: jest.Mocked<UtilsService>;
  const gameValueSig = signal<any>({});
  const isAuthSig = signal<any>({});

  beforeEach(async () => {
    queryParamMap$ = new BehaviorSubject(convertToParamMap({}));

    const mockRouter = {
      navigate: jest.fn().mockResolvedValue(true),
    };
    mockGameStore = {
      gameResource: {
        value: () => gameValueSig(),
        isLoading: jest.fn().mockReturnValue(false),
        error: jest.fn().mockReturnValue(null),
        status: jest.fn().mockReturnValue('resolved'),
        reload: jest.fn(),
      },
      loadGame: jest.fn(),
      clearGame: jest.fn(),
    };
    authStore = {
      isAuthenticated: () => isAuthSig(),
    };
    paramMap$ = new BehaviorSubject(convertToParamMap({}));
    utils = {
      scrollToTop: jest.fn(),
      isMobile: jest.fn(),
      showUserConnectedOnlyToast: jest.fn(),
    } as unknown as jest.Mocked<UtilsService>;

    await TestBed.configureTestingModule({
      imports: [Game, RouterModule.forRoot([]), TranslateModule.forRoot()],
      providers: [
        provideHttpClient(),
        MessageService,
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: paramMap$.asObservable(),
            queryParamMap: queryParamMap$.asObservable(),
          },
        },
        { provide: GameStore, useValue: mockGameStore },
        { provide: UtilsService, useValue: utils },
        { provide: AuthStore, useValue: authStore },
        { provide: Router, useValue: mockRouter },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Game);
    component = fixture.componentInstance;
    component.selectedAnnouncementId = signal<string | null>(null);
    component.detailDialogVisible = signal<boolean>(false);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    gameValueSig.set({});
    gameValueSig.set(false);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('if gameId is provided, should send it to game store and load game', () => {
    paramMap$.next(convertToParamMap({ igdbId: 'test-game-id' }));
    fixture = TestBed.createComponent(Game);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(mockGameStore.loadGame).toHaveBeenCalledWith('test-game-id');
    expect(utils.scrollToTop).toHaveBeenCalled();
    mockGameStore.loadGame.mockReturnValue('fake-result');
  });

  it('if gameId is empty, should not call loadGame', () => {
    paramMap$.next(convertToParamMap({}));
    fixture = TestBed.createComponent(Game);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(mockGameStore.loadGame).not.toHaveBeenCalled();
    expect(utils.scrollToTop).not.toHaveBeenCalled();
  });

  it('it should load the game', () => {
    gameValueSig.set({
      id: 'test-game-id',
      igdbId: 1,
      name: 'Test Game',
    });

    fixture.detectChanges();
    expect(component.game()).toEqual({
      id: 'test-game-id',
      igdbId: 1,
      name: 'Test Game',
    });
    expect(utils.scrollToTop).not.toHaveBeenCalled();
  });

  it('it should show warn toast if non authenticated user wants create announcement', () => {
    isAuthSig.set(false);
    fixture.detectChanges();
    component.openCreateAnnouncementDialog();
    expect(utils.showUserConnectedOnlyToast).toHaveBeenCalled();
    expect(component.createAnnouncementVisible).toBe(false);
  });
  it('it should not show warn toast if authenticated user wants create announcement', () => {
    isAuthSig.set(true);
    fixture.detectChanges();
    component.openCreateAnnouncementDialog();
    expect(utils.showUserConnectedOnlyToast).not.toHaveBeenCalled();
    expect(component.editMode()).toBe(false);
    expect(component.announcementToEdit()).toBe(undefined);
    expect(component.createAnnouncementVisible).toBe(true);
  });
  it('it should show warn toast if non authenticated user wants update announcement', () => {
    isAuthSig.set(false);
    fixture.detectChanges();
    component.onAnnouncementEdit({} as any);
    expect(utils.showUserConnectedOnlyToast).toHaveBeenCalled();
    expect(component.createAnnouncementVisible).toBe(false);
  });
  it('it should not show warn toast if authenticated user wants update announcement', () => {
    isAuthSig.set(true);
    fixture.detectChanges();
    component.onAnnouncementEdit({ toto: 'ro', announcement: { chihi: 'ro' } } as any);
    expect(utils.showUserConnectedOnlyToast).not.toHaveBeenCalled();
    expect(component.editMode()).toBe(true);
    expect(component.announcementToEdit()).toStrictEqual({ chihi: 'ro' });
    expect(component.createAnnouncementVisible).toBe(true);
  });
  it('should open dialog when announcement query param is present', () => {
    queryParamMap$.next(convertToParamMap({ announcement: 'test-announcement-id' }));
    fixture.detectChanges();
    expect(component.selectedAnnouncementId()).toBe('test-announcement-id');
    expect(component.detailDialogVisible()).toBe(true);
  });
  it('should do nothing if announcementId is empty', () => {
    component.onAnnouncementClick('');
    expect(component.selectedAnnouncementId()).toBeNull();
    expect(component.detailDialogVisible()).toBe(false);
  });

  it('should set selectedAnnouncementId and show detail dialog', () => {
    const id = '123';
    component.onAnnouncementClick(id);
    expect(component.selectedAnnouncementId()).toBe(id);
    expect(component.detailDialogVisible()).toBe(true);
  });
});
