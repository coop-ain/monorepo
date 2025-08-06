import { GameStore } from './game.store';
import { TestBed } from '@angular/core/testing';
import { EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';

describe('GameStore', () => {
  let store: GameStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    }).compileComponents();
    runInInjectionContext(TestBed.inject(EnvironmentInjector), () => {
      store = new GameStore();
    });
  });

  it('should initialize with default searchResource value', () => {
    const value = store.searchResource.value();
    expect(value.total).toBe(0);
    expect(value.data).toEqual([]);
  });
  it('should put offset 0 if search text is new', () => {
    store.search('zelda', 10, 20);
    const result = store['searchParams']();

    expect(result).toEqual({
      search: 'zelda',
      limit: 10,
      offset: 0,
    });
  });
  it('should keep offset if search text isn\t new', () => {
    store.search('zelda', 10, 0);
    store.search('zelda', 10, 20);
    const result = store['searchParams']();

    expect(result).toEqual({
      search: 'zelda',
      limit: 10,
      offset: 20,
    });
  });
  it('should reset offset if search term changes', () => {
    store.search('test', 20, 5);
    store.search('new', 20, 5);
    const result = store['searchParams']();

    expect(result.offset).toBe(0);
    expect(result.search).toBe('new');
  });
  it('should not update searchParams if values are the same', () => {
    store.search('', 20, 0);
    const spy = jest.spyOn(store['searchParams'], 'set');
    store.search('', 20, 0);
    expect(spy).not.toHaveBeenCalled();
  });
  it('should not search empty space if previous search is empty', () => {
    store.search('', 20, 0);
    const spy = jest.spyOn(store['searchParams'], 'set');
    store.search('       ', 20, 0);
    expect(spy).not.toHaveBeenCalled();
  });
});
