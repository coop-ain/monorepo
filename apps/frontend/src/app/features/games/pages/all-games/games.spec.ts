import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Games } from './games';
import { TranslateModule } from '@ngx-translate/core';
import { IGameLight } from '@shared/src';
import { GameStore } from '../../stores/game.store';
import { MessageService } from 'primeng/api';
import { PLATFORM_ID } from '@angular/core';
import { UtilsService } from '../../../../core/services/utils.service';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { provideHttpClient } from '@angular/common/http';
import { SwPush } from '@angular/service-worker';

class MockIntersectionObserver {
  observe = jest.fn();
  disconnect = jest.fn();
  constructor(public callback: (entries: any[]) => void) {}
}

Object.defineProperty(global, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver,
});

Object.defineProperty(global, 'CSS', {
  value: { supports: jest.fn(() => false) },
});

Object.defineProperty(window, 'getComputedStyle', {
  value: jest.fn(() => ({ getPropertyValue: jest.fn(() => '') })),
});

describe('Games Component - Unit Tests', () => {
  let component: Games;
  let fixture: ComponentFixture<Games>;
  let mockGameStore: any;
  let mockUtilsService: any;

  const mockGameData: IGameLight[] = [
    { id: 'test1', igdbId: 1, name: 'Game 1' } as IGameLight,
    { id: 'test2', igdbId: 2, name: 'Game 2' } as IGameLight,
  ];

  const createMockSearchResource = (data: any[] = [], hasMore = false, isLoading = false) => {
    return {
      value: () => ({ data, hasMore, total: data.length }),
      isLoading: () => isLoading,
      error: () => null,
      status: () => (isLoading ? 'loading' : 'resolved'),
      reload: jest.fn(),
    };
  };

  beforeEach(async () => {
    mockUtilsService = {
      scrollToTop: jest.fn(),
    };

    mockGameStore = {
      itemsPerPage: 50,
      search: jest.fn().mockResolvedValue(true),
      searchResource: createMockSearchResource([]),
      initSearch: { set: jest.fn() }, // <-- ajout
    };

    await TestBed.configureTestingModule({
      imports: [Games, TranslateModule.forRoot(), NoopAnimationsModule],
      providers: [
        provideHttpClient(),
        MessageService,
        { provide: GameStore, useValue: mockGameStore },
        { provide: UtilsService, useValue: mockUtilsService },
        { provide: PLATFORM_ID, useValue: 'browser' },
        { provide: SwPush, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Games);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    jest.restoreAllMocks();
    fixture?.destroy();
  });

  describe('Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with correct default values', () => {
      expect(component['searchInput']()).toBe('');
      expect(component['allGames']()).toEqual([]);
      expect(component['hasMore']()).toBe(true);
      expect(component['isLoadingMore']()).toBe(false);
      expect(component['currentPage']).toBe(1);
      expect(component['isInitialLoad']).toBe(true);
    });

    it('should call loadInitialGames on construction', () => {
      expect(mockGameStore.search).toHaveBeenCalledWith('', 50, 0);
    });
  });

  describe('Computed Properties', () => {
    beforeEach(() => {
      mockGameStore.searchResource = createMockSearchResource([], false, false);
      fixture.detectChanges();
    });

    it('should compute canLoadMore correctly when all conditions are true', () => {
      component['hasMore'].set(true);
      component['isLoadingMore'].set(false);
      mockGameStore.searchResource = createMockSearchResource([], false, false);

      fixture.detectChanges();
      TestBed.tick();

      expect(component['canLoadMore']()).toBe(true);
    });

    it('should compute canLoadMore as false when hasMore is false', () => {
      component['hasMore'].set(false);
      component['isLoadingMore'].set(false);

      fixture.detectChanges();
      TestBed.tick();

      expect(component['canLoadMore']()).toBe(false);
    });

    it('should compute canLoadMore as false when isLoadingMore is true', () => {
      component['hasMore'].set(true);
      component['isLoadingMore'].set(true);

      fixture.detectChanges();
      TestBed.tick();

      expect(component['canLoadMore']()).toBe(false);
    });

    it('should compute isEmpty as true when no games and not loading', () => {
      component['allGames'].set([]);
      component['isLoadingMore'].set(false);

      fixture.detectChanges();
      TestBed.tick();

      expect(component['isEmpty']()).toBe(true);
    });

    it('should compute isEmpty as false when games exist', () => {
      mockGameStore.searchResource = createMockSearchResource(mockGameData, false, false);
      component['allGames'].set(mockGameData);
      component['isLoadingMore'].set(false);

      fixture.detectChanges();
      TestBed.tick();

      expect(component['isEmpty']()).toBe(false);
    });
  });

  describe('Search Methods', () => {
    it('should call resetAndSearch on onSearch', () => {
      const spy = jest.spyOn(component as any, 'resetAndSearch');
      component.onSearch();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('Game Loading Logic', () => {
    beforeEach(() => {
      mockGameStore.searchResource = createMockSearchResource([], false, false);
      fixture.detectChanges();
    });

    it('should load more games correctly', () => {
      component['isLoadingMore'].set(false);
      component['currentPage'] = 1;
      component['searchInput'].set('test');

      (component as any).loadMoreGames();

      expect(component['isLoadingMore']()).toBe(true);
      expect(component['currentPage']).toBe(2);
      expect(mockGameStore.search).toHaveBeenCalledWith('test', 50, 50);
    });

    it('should reset state correctly', () => {
      component['allGames'].set(mockGameData);
      component['currentPage'] = 3;
      component['hasMore'].set(false);
      component['isLoadingMore'].set(true);
      component['isInitialLoad'] = false;

      (component as any).batchStateReset();

      expect(component['allGames']()).toEqual([]);
      expect(component['currentPage']).toBe(1);
      expect(component['hasMore']()).toBe(true);
      expect(component['isLoadingMore']()).toBe(false);
      expect(component['isInitialLoad']).toBe(true);
    });

    it('should call all necessary methods in resetAndSearch', async () => {
      const batchResetSpy = jest.spyOn(component as any, 'batchStateReset');
      component['searchInput'].set('test query');

      await (component as any).resetAndSearch();

      expect(batchResetSpy).toHaveBeenCalled();
      expect(mockUtilsService.scrollToTop).toHaveBeenCalled();
      expect(mockGameStore.search).toHaveBeenCalledWith('test query', 50, 0);
    });

    it('should load initial games with correct parameters', () => {
      mockGameStore.search.mockClear();

      (component as any).loadInitialGames();

      expect(mockGameStore.search).toHaveBeenCalledWith('', 50, 0);
      expect(component['currentPage']).toBe(1);
    });
  });

  describe('Game Resource Handling', () => {
    it('should handle games loaded on initial load', () => {
      component['isInitialLoad'] = true;
      const resource = { data: mockGameData, hasMore: true };

      (component as any).handleGamesLoaded(resource);

      expect(component['allGames']()).toEqual(mockGameData);
      expect(component['hasMore']()).toBe(true);
      expect(component['isLoadingMore']()).toBe(false);
      expect(component['isInitialLoad']).toBe(false);
    });

    it('should handle games loaded on page 1 (reset scenario)', () => {
      component['isInitialLoad'] = false;
      component['currentPage'] = 1;
      component['allGames'].set([{ id: 'old', igdbId: 999 } as IGameLight]);

      const resource = { data: mockGameData, hasMore: true };

      (component as any).handleGamesLoaded(resource);

      expect(component['allGames']()).toEqual(mockGameData);
      expect(component['hasMore']()).toBe(true);
      expect(component['isLoadingMore']()).toBe(false);
    });

    it('should merge games when loading more (page > 1)', () => {
      component['isInitialLoad'] = false;
      component['currentPage'] = 2;
      component['allGames'].set([mockGameData[0]]);

      const newGameData = [mockGameData[1]];
      const resource = { data: newGameData, hasMore: false };

      (component as any).handleGamesLoaded(resource);

      expect(component['allGames']().length).toBe(2);
      expect(component['hasMore']()).toBe(false);
    });

    it('should handle empty result correctly', () => {
      (component as any).handleEmptyResult();

      expect(component['allGames']()).toEqual([]);
      expect(component['hasMore']()).toBe(false);
      expect(component['isLoadingMore']()).toBe(false);
    });

    it('should merge unique games correctly', () => {
      const current = [mockGameData[0]];
      const newGames = [mockGameData[0], mockGameData[1]];

      const result = (component as any).mergeUniqueGames(current, newGames);

      expect(result).toHaveLength(2);
      expect(result.find((g: IGameLight) => g.igdbId === 1)).toBeDefined();
      expect(result.find((g: IGameLight) => g.igdbId === 2)).toBeDefined();
    });

    it('should not update when resource is loading', () => {
      const initialGames = component['allGames']();

      (component as any).handleResourceUpdate({}, true);

      expect(component['allGames']()).toBe(initialGames);
    });

    it('should handle games loaded when resource has data', () => {
      const handleGamesLoadedSpy = jest.spyOn(component as any, 'handleGamesLoaded');
      const resource = { data: mockGameData };

      (component as any).handleResourceUpdate(resource, false);

      expect(handleGamesLoadedSpy).toHaveBeenCalledWith(resource);
    });

    it('should handle empty result when on page 1 with no data', () => {
      const handleEmptyResultSpy = jest.spyOn(component as any, 'handleEmptyResult');
      component['currentPage'] = 1;

      (component as any).handleResourceUpdate({ data: [] }, false);

      expect(handleEmptyResultSpy).toHaveBeenCalled();
    });
  });

  describe('Scroll and Intersection Handling', () => {
    beforeEach(() => {
      mockGameStore.searchResource = createMockSearchResource([], false, false);
      fixture.detectChanges();
    });

    it('should load more on intersection when canLoadMore is true', () => {
      const loadMoreSpy = jest.spyOn(component as any, 'loadMoreGames');
      component['hasMore'].set(true);
      component['isLoadingMore'].set(false);

      const mockEntries = [{ isIntersecting: true }] as IntersectionObserverEntry[];
      (component as any).handleIntersection(mockEntries);

      expect(loadMoreSpy).toHaveBeenCalled();
    });

    it('should not load more on intersection when canLoadMore is false', () => {
      const loadMoreSpy = jest.spyOn(component as any, 'loadMoreGames');
      component['hasMore'].set(false);

      const mockEntries = [{ isIntersecting: true }] as IntersectionObserverEntry[];
      (component as any).handleIntersection(mockEntries);

      expect(loadMoreSpy).not.toHaveBeenCalled();
    });

    it('should create scroll handler that loads more when near bottom', () => {
      const loadMoreSpy = jest.spyOn(component as any, 'loadMoreGames');
      component['hasMore'].set(true);
      component['isLoadingMore'].set(false);

      Object.defineProperty(document.documentElement, 'scrollTop', {
        value: 400,
        configurable: true,
      });
      Object.defineProperty(document.documentElement, 'scrollHeight', {
        value: 1000,
        configurable: true,
      });
      Object.defineProperty(document.documentElement, 'clientHeight', {
        value: 400,
        configurable: true,
      });

      const scrollHandler = (component as any).createScrollHandler();
      scrollHandler();

      expect(loadMoreSpy).toHaveBeenCalled();
    });

    it('should not load more when not near bottom', () => {
      const loadMoreSpy = jest.spyOn(component as any, 'loadMoreGames');
      component['hasMore'].set(true);
      component['isLoadingMore'].set(false);

      Object.defineProperty(document.documentElement, 'scrollTop', {
        value: 0,
        configurable: true,
      });
      Object.defineProperty(document.documentElement, 'scrollHeight', {
        value: 2000,
        configurable: true,
      });
      Object.defineProperty(document.documentElement, 'clientHeight', {
        value: 400,
        configurable: true,
      });

      const scrollHandler = (component as any).createScrollHandler();
      scrollHandler();

      expect(loadMoreSpy).not.toHaveBeenCalled();
    });
  });

  describe('Lifecycle Management', () => {
    it('should initialize intersection observer after view init', () => {
      const mockElement = { nativeElement: document.createElement('div') };
      jest.spyOn(component as any, 'scrollAnchor').mockReturnValue(mockElement);

      component.ngAfterViewInit();

      expect(component['intersectionObserver']).toBeInstanceOf(MockIntersectionObserver);
    });

    it('should cleanup properly on destroy', () => {
      const mockObserver = { disconnect: jest.fn() };
      component['intersectionObserver'] = mockObserver as any;

      const destroySpy = jest.spyOn(component['destroy$'], 'next');
      const completeSpy = jest.spyOn(component['destroy$'], 'complete');

      component.ngOnDestroy();

      expect(destroySpy).toHaveBeenCalled();
      expect(completeSpy).toHaveBeenCalled();
      expect(mockObserver.disconnect).toHaveBeenCalled();
    });

    it('should handle missing scroll container gracefully', () => {
      jest.spyOn(document, 'querySelector').mockReturnValue(null);

      expect(() => {
        (component as any).setupScrollListener();
      }).not.toThrow();
    });
  });
  describe('getSearchMessage', () => {
    beforeEach(() => {
      mockGameStore.searchResource = createMockSearchResource([], false, false);
      fixture.detectChanges();
    });

    it('should return empty string when no results and no search term', () => {
      component['allGames'].set([]);
      component['searchInput'].set('');

      const result = component.getSearchMessage();

      expect(result).toBe('');
    });

    it('should return no results message when no results with search term', () => {
      component['allGames'].set([]);
      component['searchInput'].set('mario');

      const result = component.getSearchMessage();

      expect(result).toBe('Aucun résultat pour "mario"');
    });

    it('should return singular message for 1 game', () => {
      component['allGames'].set([mockGameData[0]]);

      const result = component.getSearchMessage();

      expect(result).toBe('1 jeu trouvé');
    });

    it('should return plural message for multiple games', () => {
      component['allGames'].set(mockGameData);

      const result = component.getSearchMessage();

      expect(result).toBe('2 jeux trouvés');
    });

    it('should handle search term with whitespace', () => {
      component['allGames'].set([]);
      component['searchInput'].set('  mario  ');

      const result = component.getSearchMessage();

      expect(result).toBe('Aucun résultat pour "mario"');
    });

    it('should return correct message for 5 games', () => {
      const fiveGames = Array.from(
        { length: 5 },
        (_, i) =>
          ({
            id: `test${i}`,
            igdbId: i,
            name: `Game ${i}`,
          }) as IGameLight
      );

      component['allGames'].set(fiveGames);

      const result = component.getSearchMessage();

      expect(result).toBe('5 jeux trouvés');
    });
  });
});
