import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Games } from './games';
import { provideHttpClient } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';
import { IGameLight, IPaginationResponse } from '@shared/src';
import { GameStore } from '../../stores/game.store';

describe('Games', () => {
  let component: Games;
  let fixture: ComponentFixture<Games>;

  const mockResponse: IPaginationResponse<IGameLight> = {
    total: 100,
    data: [],
    page: 1,
    limit: 20,
    offset: 0,
    totalPages: 5,
    hasMore: true,
  };

  const mockGameStore = {
    searchResource: {
      value: () => mockResponse,
      isLoading: () => false,
    },
    search: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Games, TranslateModule.forRoot()],
      providers: [provideHttpClient(), { provide: GameStore, useValue: mockGameStore }],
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
    component['offset'].set(40);
    component['nbElementsPerPage'].set(10);

    component.onSearch();

    expect(mockGameStore.search).toHaveBeenCalledWith('elden ring', 10, 40);
  });

  it('should trigger search on page change', () => {
    const spy = jest.spyOn(component, 'onSearch');
    component.onPageChange({ first: 20, rows: 10, page: 2, pageCount: 10 });

    expect(component.offset()).toBe(20);
    expect(component.nbElementsPerPage()).toBe(10);
    expect(spy).toHaveBeenCalled();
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
