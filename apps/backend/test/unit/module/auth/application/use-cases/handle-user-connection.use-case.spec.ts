import { EventEmitter2 } from '@nestjs/event-emitter';
import { HandleUserConnectionUseCase } from '../../../../../../src/modules/auth/application/use-cases/handle-user-connection.use-case';
import { OnlineUsersCountService } from '../../../../../../src/modules/auth/application/services/online-users-count.service';
import { AuthGateway } from '../../../../../../src/modules/auth/infrastructure/websocket/auth.gateway';
import { Test, TestingModule } from '@nestjs/testing';
import { OnlineUserCount } from '../../../../../../src/modules/auth/domain/value-objects/online-user-count';

describe('HandleUserConnectionUseCase', () => {
  let useCase: HandleUserConnectionUseCase;
  let eventEmitter: jest.Mocked<EventEmitter2>;
  let onlineUserCountService: jest.Mocked<OnlineUsersCountService>;
  let authGateway: jest.Mocked<AuthGateway>;

  beforeEach(async () => {
    const mockEventEmitter = {
      emit: jest.fn(),
    };

    const mockOnlineUserCountService = {
      calculateCount: jest.fn(),
    };

    const mockAuthGateway = {
      server: {} as any,
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HandleUserConnectionUseCase,
        { provide: EventEmitter2, useValue: mockEventEmitter },
        { provide: OnlineUsersCountService, useValue: mockOnlineUserCountService },
        { provide: AuthGateway, useValue: mockAuthGateway },
      ],
    }).compile();

    useCase = module.get<HandleUserConnectionUseCase>(HandleUserConnectionUseCase);
    eventEmitter = module.get(EventEmitter2);
    onlineUserCountService = module.get(OnlineUsersCountService);
    authGateway = module.get(AuthGateway);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  it('should calculate count and emit event with correct data', async () => {
    const mockCount = new OnlineUserCount(5, 3);
    onlineUserCountService.calculateCount.mockResolvedValue(mockCount);

    await useCase.execute();

    expect(onlineUserCountService.calculateCount).toHaveBeenCalledWith(authGateway.server);
    expect(eventEmitter.emit).toHaveBeenCalledWith('auth.user.count.updated', {
      players: 5,
      visitors: 3,
      total: 8,
    });
  });

  it('should handle empty count correctly', async () => {
    const emptyCount = OnlineUserCount.empty();
    onlineUserCountService.calculateCount.mockResolvedValue(emptyCount);

    await useCase.execute();

    expect(eventEmitter.emit).toHaveBeenCalledWith('auth.user.count.updated', {
      players: 0,
      visitors: 0,
      total: 0,
    });
  });

  it('should handle service errors gracefully', async () => {
    onlineUserCountService.calculateCount.mockRejectedValue(new Error('Service error'));

    await expect(useCase.execute()).rejects.toThrow('Service error');
    expect(eventEmitter.emit).not.toHaveBeenCalled();
  });
});
