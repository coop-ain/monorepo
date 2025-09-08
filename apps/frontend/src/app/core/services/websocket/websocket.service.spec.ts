import { TestBed } from '@angular/core/testing';
import { WebSocketService } from './websocket.service';

const mockSocket = {
  connect: jest.fn(),
  disconnect: jest.fn(),
  on: jest.fn(),
  connected: false,
};

jest.mock('./websocket.factory', () => ({
  createWebSocket: jest.fn(() => mockSocket),
}));

describe('WebSocketService', () => {
  let service: WebSocketService;

  beforeEach(() => {
    jest.clearAllMocks();
    mockSocket.connected = false;

    TestBed.configureTestingModule({});
    service = TestBed.inject(WebSocketService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should connect socket and setup listeners on construction', () => {
    expect(mockSocket.connect).toHaveBeenCalled();
    expect(mockSocket.on).toHaveBeenCalledWith('connect_error', expect.any(Function));
  });

  describe('connect', () => {
    it('should connect socket when not connected', () => {
      mockSocket.connected = false;
      jest.clearAllMocks();

      const result = service.connect();

      expect(mockSocket.connect).toHaveBeenCalled();
      expect(result).toBe(mockSocket);
    });

    it('should not connect socket when already connected', () => {
      mockSocket.connected = true;
      jest.clearAllMocks();

      const result = service.connect();

      expect(mockSocket.connect).not.toHaveBeenCalled();
      expect(result).toBe(mockSocket);
    });
  });

  describe('getSocket', () => {
    it('should return the socket instance', () => {
      const result = service.getSocket();
      expect(result).toBe(mockSocket);
    });
  });

  describe('disconnect', () => {
    it('should disconnect the socket', () => {
      service.disconnect();
      expect(mockSocket.disconnect).toHaveBeenCalled();
    });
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
      jest.clearAllMocks();

      service.forceReconnect();

      expect(mockSocket.disconnect).toHaveBeenCalled();

      jest.advanceTimersByTime(100);

      expect(mockSocket.connect).toHaveBeenCalled();
    });

    it('should not do anything when socket is not connected', () => {
      mockSocket.connected = false;
      jest.clearAllMocks();

      service.forceReconnect();

      expect(mockSocket.disconnect).not.toHaveBeenCalled();
      expect(mockSocket.connect).not.toHaveBeenCalled();
    });
  });

  describe('connect_error event', () => {
    it('should log error when connect_error event is received', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const errorHandler = mockSocket.on.mock.calls.find(call => call[0] === 'connect_error')[1];

      const error = new Error('Connection failed');
      errorHandler(error);

      expect(consoleSpy).toHaveBeenCalledWith('WebSocket connection error:', error);

      consoleSpy.mockRestore();
    });
  });
});
