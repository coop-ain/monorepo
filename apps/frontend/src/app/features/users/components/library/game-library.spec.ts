import { TestBed } from '@angular/core/testing';
import { signal, WritableSignal } from '@angular/core';
import { GameLibrary } from './game-library';
import { UserStore } from '@frontend/src/app/features/users/stores/user.store';
import { LibraryWebsocketService } from '@frontend/src/app/features/users/services/websocket/library-websocket.service';
import { UtilsService } from '@frontend/src/app/core/services/utils.service';
import { TranslateModule } from '@ngx-translate/core';
import { provideHttpClient } from '@angular/common/http';
import { ConfirmationService, MessageService } from 'primeng/api';
import { SwPush } from '@angular/service-worker';

describe('GameLibrary', () => {
  let component: GameLibrary;
  let userStoreMock: Partial<UserStore>;
  let libraryWsMock: Partial<LibraryWebsocketService>;
  let utilsMock: Partial<UtilsService>;

  beforeEach(() => {
    userStoreMock = {
      library: signal({
        data: [{ id: 'g1' }],
        total: 1,
        page: 1,
        limit: 50,
        offset: 0,
        totalPages: 1,
        hasMore: false,
      }) as WritableSignal<any>,
      isLibraryLoading: signal(false) as WritableSignal<boolean>,
    };

    libraryWsMock = {
      initializeWithBookmarks: jest.fn(),
      getJoinableCount: jest.fn().mockReturnValue(3),
    };

    utilsMock = {
      translate: jest.fn().mockImplementation((key, params) => `${key}-${params?.count}`),
    };

    TestBed.configureTestingModule({
      imports: [GameLibrary, TranslateModule.forRoot()],
      providers: [
        provideHttpClient(),
        MessageService,
        ConfirmationService,
        { provide: SwPush, useValue: {} },
        GameLibrary,
        { provide: UserStore, useValue: userStoreMock },
        { provide: LibraryWebsocketService, useValue: libraryWsMock },
        { provide: UtilsService, useValue: utilsMock },
      ],
    });

    component = TestBed.inject(GameLibrary);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call initializeWithBookmarks when bookmarks.data has items', () => {
    component['initializeBookmarks']();
    expect(libraryWsMock.initializeWithBookmarks).toHaveBeenCalledWith([{ id: 'g1' }]);
  });

  it('should handle empty bookmarks gracefully', () => {
    (userStoreMock.library as WritableSignal<any>).set({
      data: [],
      total: 0,
      page: 1,
      limit: 50,
      offset: 0,
      totalPages: 0,
      hasMore: false,
    });

    component['initializeBookmarks']();
    expect(libraryWsMock.initializeWithBookmarks).not.toHaveBeenCalled();
  });

  it('getBadgeData should return value and title', () => {
    const badgeSignal = component.getBadgeData('g1');
    expect(badgeSignal).toBeDefined();

    const badge = badgeSignal!();
    expect(badge.value).toBe(3);
    expect(badge.title).toBe('library.joinableAnnouncementBadge-3');
  });
});
