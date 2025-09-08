import { UserOnlineWebsocketService } from '@frontend/src/app/core/services/websocket/user-online-websocket.service';
import { TestBed } from '@angular/core/testing';
import { IOnlineUsersCount } from '@shared/src/lib/domain/modules/auth/online-users-count.interface';
import { WebSocketService } from '@frontend/src/app/core/services/websocket/websocket.service';

describe('UserOnlineWebsocketService', () => {
  let service: UserOnlineWebsocketService;
  let mockWebSocketService: Partial<WebSocketService>;
  let mockSocket: any;

  beforeEach(() => {
    mockSocket = {
      on: jest.fn(),
      connected: true,
    };

    mockWebSocketService = {
      getSocket: jest.fn().mockReturnValue(mockSocket),
      forceReconnect: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: WebSocketService, useValue: mockWebSocketService }],
    });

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
    expect(mockWebSocketService.getSocket).toHaveBeenCalled();
    expect(mockSocket.on).toHaveBeenCalledWith('users_count_updated', expect.any(Function));
  });

  it('should update userStats when receiving users_count_updated event', () => {
    const usersCountHandler = (mockSocket.on as jest.Mock).mock.calls.find(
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

  describe('forceReconnect', () => {
    it('should call webSocketService.forceReconnect', () => {
      service.forceReconnect();

      expect(mockWebSocketService.forceReconnect).toHaveBeenCalled();
    });
  });
});
