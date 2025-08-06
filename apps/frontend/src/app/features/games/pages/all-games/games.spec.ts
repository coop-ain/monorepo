import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Games } from './games';
import { provideHttpClient } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';
import { IGameLight, IPaginationResponse } from '@shared/src';
import { GameStore } from '../../stores/game.store';

class MockIntersectionObserver {
  observe = jest.fn();
  disconnect = jest.fn();
  unobserve = jest.fn();
}
Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver,
});

Object.defineProperty(global, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver,
});
describe('Games', () => {
  let component: Games;
  let fixture: ComponentFixture<Games>;

  const mockResponse: IPaginationResponse<IGameLight> = {
    total: 100,
    data: [],
    page: 1,
    limit: 50,
    offset: 0,
    totalPages: 2,
    hasMore: true,
  };

  const mockGameStore = {
    itemsPerPage: 50,
    // searchParams: {
    //   value: () => ({
    //     search: '',
    //     limit: 50,
    //     offset: 0,
    //   }),
    //   set: jest.fn(),
    // },
    searchResource: {
      value: () => mockResponse,
      isLoading: () => false,
    },
    search: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Games, TranslateModule.forRoot()],
      providers: [
        provideHttpClient(),
        { provide: GameStore, useValue: mockGameStore },
        IntersectionObserver,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Games);
    component = fixture.componentInstance;
    mockGameStore.search.mockClear();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should call gameStore.search on onSearch', () => {
    component['searchInput'].set('elden ring');
    component.onSearch();

    expect(mockGameStore.search).toHaveBeenCalledWith('elden ring', 50, 0);
  });

  it('should call search if input is only whitespace', () => {
    component['searchInput'].set('   ');
    component.onTrackSearchInput();

    expect(mockGameStore.search).toHaveBeenCalled();
  });

  it('should not call search if input is not empty', () => {
    component['searchInput'].set('pokemon');
    component.onTrackSearchInput();

    expect(mockGameStore.search).not.toHaveBeenCalled();
  });
});
