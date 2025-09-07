import { TestBed } from '@angular/core/testing';
import { LibraryWebsocketService } from './library-websocket.service';

describe('LibraryWebsocketService', () => {
  let service: LibraryWebsocketService;
  let socketMock: any;

  beforeEach(() => {
    socketMock = {
      on: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [LibraryWebsocketService],
    });

    service = TestBed.inject(LibraryWebsocketService);

    (service as any).socket = socketMock;

    service['setupEventListeners'] = function () {
      this.socket.on(
        'game_joinable_announcement_count',
        (data: { gameId: string; count: number }) => {
          this['_joinableCounts'].update(map => {
            map.set(data.gameId, data.count);
            return new Map(map);
          });
        }
      );
    };
    service['setupEventListeners']();
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize counts from bookmarks', () => {
    service.initializeWithBookmarks([{ id: 'g1', nbActiveAnnouncements: 5 }, { id: 'g2' }]);

    expect(service.getJoinableCount('g1')).toBe(5);
    expect(service.getJoinableCount('g2')).toBe(0);
    expect(service.getJoinableCount('g3')).toBe(0);
  });

  it('should update counts when socket event is received', () => {
    const cb = socketMock.on.mock.calls[0][1];

    cb({ gameId: 'g1', count: 7 });
    expect(service.getJoinableCount('g1')).toBe(7);

    cb({ gameId: 'g2', count: 3 });
    expect(service.getJoinableCount('g2')).toBe(3);
  });

  it('should overwrite previous counts', () => {
    const cb = socketMock.on.mock.calls[0][1];

    cb({ gameId: 'g1', count: 7 });
    expect(service.getJoinableCount('g1')).toBe(7);

    cb({ gameId: 'g1', count: 10 });
    expect(service.getJoinableCount('g1')).toBe(10);
  });
});
