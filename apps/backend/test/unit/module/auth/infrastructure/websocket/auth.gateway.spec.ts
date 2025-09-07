import { AuthGateway } from '../../../../../../src/modules/auth/infrastructure/websocket/auth.gateway';
import { HandleUserConnectionUseCase } from '../../../../../../src/modules/auth/application/use-cases/handle-user-connection.use-case';
import { WsAuthService } from '../../../../../../src/shared/infrastructure/websocket/services/ws-auth.service';
import { Test, TestingModule } from '@nestjs/testing';
import { IOnlineUsersCount } from '../../../../../../../../shared/src/lib/domain/modules/auth/online-users-count.interface';
import { EventEmitter2 } from '@nestjs/event-emitter';

describe('AuthGateway', () => {
  let gateway: AuthGateway;
  let handleUserConnectionUseCase: jest.Mocked<HandleUserConnectionUseCase>;
  let wsAuthService: jest.Mocked<WsAuthService>;

  const createMockClient = (user?: any, isAuthenticated = false) => ({
    user,
    isAuthenticated,
    join: jest.fn().mockResolvedValue(void 0),
  });

  const createMockServer = () => ({
    emit: jest.fn(),
  });

  beforeEach(async () => {
    const mockHandleUserConnectionUseCase = {
      execute: jest.fn().mockResolvedValue(void 0),
    };

    const mockWsAuthService = {
      authenticateSocket: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthGateway,
        { provide: HandleUserConnectionUseCase, useValue: mockHandleUserConnectionUseCase },
        { provide: WsAuthService, useValue: mockWsAuthService },
        { provide: EventEmitter2, useValue: { emit: jest.fn() } },
      ],
    }).compile();

    gateway = module.get<AuthGateway>(AuthGateway);
    handleUserConnectionUseCase = module.get(HandleUserConnectionUseCase);
    wsAuthService = module.get(WsAuthService);

    // Mock du server
    gateway.server = createMockServer() as any;
  });

  describe('handleConnection', () => {
    it('should join authenticated_users room when user is authenticated', async () => {
      const mockUser = { sub: 'user123' };
      const client = createMockClient(mockUser) as any;

      await gateway.handleConnection(client);

      expect(client.isAuthenticated).toBe(true);
      expect(client.join).toHaveBeenCalledWith('authenticated_users');
      expect(handleUserConnectionUseCase.execute).toHaveBeenCalled();
    });

    it('should join anonymous_visitors room when user is not authenticated', async () => {
      const client = createMockClient() as any;

      await gateway.handleConnection(client);

      expect(client.isAuthenticated).toBe(false);
      expect(client.join).toHaveBeenCalledWith('anonymous_visitors');
      expect(handleUserConnectionUseCase.execute).toHaveBeenCalled();
    });
  });

  describe('handleDisconnect', () => {
    it('should call handleUserConnectionUseCase on disconnect', async () => {
      const client = createMockClient({ sub: 'user-123' }, true) as any;

      await gateway.handleDisconnect(client);

      expect(handleUserConnectionUseCase.execute).toHaveBeenCalled();
    });
  });

  describe('handleUserStatsUpdated', () => {
    it('should emit users_count_updated event with correct data', () => {
      const mockStats: IOnlineUsersCount = {
        total: 15,
        players: 10,
        visitors: 5,
      };

      gateway.handleUserStatsUpdated(mockStats);

      expect(gateway.server.emit).toHaveBeenCalledWith('users_count_updated', mockStats);
    });
  });
});
