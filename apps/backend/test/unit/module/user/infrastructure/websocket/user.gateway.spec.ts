import { Server, Socket } from 'socket.io';
import { UserGateway } from '../../../../../../src/modules/user/infrastructure/websocket/user.gateway';
import { GetMyLibraryUseCase } from '../../../../../../src/modules/user/application/use-cases/get-my-library.use-case';

describe('UserGateway', () => {
  let gateway: UserGateway;
  let getMyLibraryUseCase: jest.Mocked<GetMyLibraryUseCase>;
  let mockServer: jest.Mocked<Server>;
  let mockSocket: jest.Mocked<Socket>;

  beforeEach(() => {
    getMyLibraryUseCase = {
      execute: jest.fn(),
    } as any;

    mockSocket = {
      join: jest.fn().mockResolvedValue(undefined),
      leave: jest.fn().mockResolvedValue(undefined),
    } as any;

    mockServer = {
      sockets: {
        sockets: new Map<string, Socket>(),
      },
    } as any;

    gateway = new UserGateway(getMyLibraryUseCase);
    gateway.server = mockServer;
  });

  it('should add user sockets and join library rooms on user.connected', async () => {
    const event = { userId: 'u1', socketId: 's1' };
    (getMyLibraryUseCase.execute as jest.Mock).mockResolvedValue({
      data: [{ id: 'g1' }, { id: 'g2' }],
    } as any);

    mockServer.sockets.sockets.set('s1', mockSocket);

    await gateway.handleUserConnected(event);

    expect(getMyLibraryUseCase.execute).toHaveBeenCalledWith('u1', { limit: 50, offset: 0 });
    expect(mockSocket.join).toHaveBeenCalledWith('library_g1');
    expect(mockSocket.join).toHaveBeenCalledWith('library_g2');
  });

  it('should do nothing if socket not found on user.connected', async () => {
    getMyLibraryUseCase.execute.mockResolvedValue({ data: [{ id: 'g1' }] } as any);

    await gateway.handleUserConnected({ userId: 'u1', socketId: 'unknown' });

    expect(getMyLibraryUseCase.execute).toHaveBeenCalled();
    // join non appelé car socket inexistant
    expect(mockSocket.join).not.toHaveBeenCalled();
  });

  it('should join new room on game_added', async () => {
    // Préparer userSockets
    (gateway as any).userSockets.set('u1', new Set(['s1']));
    mockServer.sockets.sockets.set('s1', mockSocket);

    await gateway.handleGameAdded({ userId: 'u1', gameId: 'g99' });

    expect(mockSocket.join).toHaveBeenCalledWith('library_g99');
  });

  it('should leave room on game_removed', async () => {
    (gateway as any).userSockets.set('u1', new Set(['s1']));
    mockServer.sockets.sockets.set('s1', mockSocket);

    await gateway.handleGameRemoved({ userId: 'u1', gameId: 'g99' });

    expect(mockSocket.leave).toHaveBeenCalledWith('library_g99');
  });

  it('should remove user socket on disconnected', async () => {
    (gateway as any).userSockets.set('u1', new Set(['s1']));

    await gateway.handleUserDisConnected({ userId: 'u1', socketId: 's1' });

    expect((gateway as any).userSockets.has('u1')).toBe(false);
  });

  it('should handle findUserSockets with unknown userId', () => {
    const result = (gateway as any).findUserSockets('unknown');
    expect(result).toEqual([]);
  });

  it('should handle findUserSockets with undefined userId', () => {
    const result = (gateway as any).findUserSockets(undefined);
    expect(result).toEqual([]);
  });
});
