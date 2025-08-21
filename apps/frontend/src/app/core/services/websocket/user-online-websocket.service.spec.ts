import { UserOnlineWebsocketService } from '@frontend/src/app/core/services/websocket/user-online-websocket.service';
import { TestBed } from '@angular/core/testing';
import { IOnlineUsersCount } from '@shared/src/lib/domain/modules/auth/online-users-count.interface';

const mockSocket = {
  on: jest.fn(),
  off: jest.fn(),
  emit: jest.fn(),
  disconnect: jest.fn(),
  connect: jest.fn(),
  connected: true,
};

jest.mock('./websocket.factory', () => ({
  createWebSocket: jest.fn(() => mockSocket),
}));

describe('UserOnlineWebsocketService', () => {
  let service: UserOnlineWebsocketService;

  beforeEach(() => {
    jest.clearAllMocks();
    mockSocket.connected = true;

    TestBed.configureTestingModule({});
    service = TestBed.inject(UserOnlineWebsocketService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have initial userStats with zero values', () => {
    const stats = service.userStats();

    expect(stats).toEqual({
      players: 0,
      visitors: 0,
      total: 0,
    });
  });

  it('should setup event listeners on construction', () => {
    expect(mockSocket.on).toHaveBeenCalledWith('users_count_updated', expect.any(Function));
    expect(mockSocket.on).toHaveBeenCalledWith('connect_error', expect.any(Function));
  });

  it('should update userStats when receiving users_count_updated event', () => {
    const usersCountHandler = mockSocket.on.mock.calls.find(
      call => call[0] === 'users_count_updated'
    )[1];

    const newStats: IOnlineUsersCount = {
      players: 5,
      visitors: 3,
      total: 8,
    };

    usersCountHandler(newStats);

    expect(service.userStats()).toEqual(newStats);
  });

  it('should log error when connect_error event is received', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

    const errorHandler = mockSocket.on.mock.calls.find(call => call[0] === 'connect_error')[1];

    const error = new Error('Connection failed');

    errorHandler(error);

    expect(consoleSpy).toHaveBeenCalledWith('WebSocket connection error:', error);

    consoleSpy.mockRestore();
  });

  describe('forceReconnect', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should disconnect and reconnect when socket is connected', () => {
      mockSocket.connected = true;

      service.forceReconnect();

      expect(mockSocket.disconnect).toHaveBeenCalled();

      jest.advanceTimersByTime(100);

      expect(mockSocket.connect).toHaveBeenCalled();
    });

    it('should not do anything when socket is not connected', () => {
      mockSocket.connected = false;

      service.forceReconnect();

      expect(mockSocket.disconnect).not.toHaveBeenCalled();
      expect(mockSocket.connect).not.toHaveBeenCalled();
    });
  });
});
