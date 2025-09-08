import { TestBed } from '@angular/core/testing';
import { LibraryWebsocketService } from './library-websocket.service';
import { WebSocketService } from '@frontend/src/app/core/services/websocket/websocket.service';

describe('LibraryWebsocketService', () => {
  let service: LibraryWebsocketService;
  let mockWebSocketService: Partial<WebSocketService>;
  let mockSocket: any;

  beforeEach(() => {
    mockSocket = {
      on: jest.fn(),
    };

    mockWebSocketService = {
      getSocket: jest.fn().mockReturnValue(mockSocket),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: WebSocketService, useValue: mockWebSocketService }],
    });

    service = TestBed.inject(LibraryWebsocketService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should setup event listeners on construction', () => {
    expect(mockWebSocketService.getSocket).toHaveBeenCalled();
    expect(mockSocket.on).toHaveBeenCalledWith(
      'game_joinable_announcement_count',
      expect.any(Function)
    );
  });

  describe('initializeWithBookmarks', () => {
    it('should initialize counts with bookmark data', () => {
      const bookmarks = [
        { id: 'game1', nbActiveAnnouncements: 5 },
        { id: 'game2', nbActiveAnnouncements: 3 },
        { id: 'game3' }, // pas de nbActiveAnnouncements
      ];

      service.initializeWithBookmarks(bookmarks);

      expect(service.getJoinableCount('game1')).toBe(5);
      expect(service.getJoinableCount('game2')).toBe(3);
      expect(service.getJoinableCount('game3')).toBe(0);
    });

    it('should handle empty bookmarks array', () => {
      service.initializeWithBookmarks([]);

      expect(service.getJoinableCount('any-game')).toBe(0);
    });
  });

  describe('getJoinableCount', () => {
    it('should return 0 for unknown game', () => {
      expect(service.getJoinableCount('unknown-game')).toBe(0);
    });

    it('should return correct count for known game', () => {
      const bookmarks = [{ id: 'game1', nbActiveAnnouncements: 7 }];
      service.initializeWithBookmarks(bookmarks);

      expect(service.getJoinableCount('game1')).toBe(7);
    });
  });

  describe('game_joinable_announcement_count event', () => {
    it('should update count when receiving event', () => {
      const eventHandler = (mockSocket.on as jest.Mock).mock.calls.find(
        call => call[0] === 'game_joinable_announcement_count'
      )[1];

      const eventData = { gameId: 'game1', count: 10 };
      eventHandler(eventData);

      expect(service.getJoinableCount('game1')).toBe(10);
    });

    it('should update existing count', () => {
      // Initialize avec une valeur
      const bookmarks = [{ id: 'game1', nbActiveAnnouncements: 5 }];
      service.initializeWithBookmarks(bookmarks);

      // Simuler l'event
      const eventHandler = (mockSocket.on as jest.Mock).mock.calls.find(
        call => call[0] === 'game_joinable_announcement_count'
      )[1];

      const eventData = { gameId: 'game1', count: 15 };
      eventHandler(eventData);

      expect(service.getJoinableCount('game1')).toBe(15);
    });

    it('should handle multiple games', () => {
      const eventHandler = (mockSocket.on as jest.Mock).mock.calls.find(
        call => call[0] === 'game_joinable_announcement_count'
      )[1];

      eventHandler({ gameId: 'game1', count: 5 });
      eventHandler({ gameId: 'game2', count: 8 });

      expect(service.getJoinableCount('game1')).toBe(5);
      expect(service.getJoinableCount('game2')).toBe(8);
    });
  });
});
