import { Server } from 'socket.io';
import { AnnouncementGateway } from '../../../../../../src/modules/announcement/infrastructure/websocket/announcement.gateway';
import { GetJoinableAnnouncementCountUseCase } from '../../../../../../src/modules/announcement/application/use-cases/get-joinable-announcement-count.use-case';

describe('AnnouncementGateway', () => {
  let gateway: AnnouncementGateway;
  let mockGetJoinableAnnouncementCount: jest.Mocked<GetJoinableAnnouncementCountUseCase>;
  let mockServer: Partial<Server> & { to: jest.Mock };

  beforeEach(() => {
    mockGetJoinableAnnouncementCount = {
      execute: jest.fn(),
    } as any;

    mockServer = {
      to: jest.fn().mockReturnThis(),
      emit: jest.fn(),
    };

    gateway = new AnnouncementGateway(mockGetJoinableAnnouncementCount);
    gateway.server = mockServer as any;
  });

  it('should call use case and emit the new count', async () => {
    mockGetJoinableAnnouncementCount.execute.mockResolvedValue(5);

    await gateway.handleJoinableCountChanged({ gameId: 'g1' });

    expect(mockGetJoinableAnnouncementCount.execute).toHaveBeenCalledWith('g1');
    expect(mockServer.to).toHaveBeenCalledWith('library_g1');
    expect(mockServer.emit).toHaveBeenCalledWith('game_joinable_announcement_count', {
      gameId: 'g1',
      count: 5,
    });
  });

  it('should handle 0 as count', async () => {
    mockGetJoinableAnnouncementCount.execute.mockResolvedValue(0);

    await gateway.handleJoinableCountChanged({ gameId: 'g2' });

    expect(mockServer.emit).toHaveBeenCalledWith('game_joinable_announcement_count', {
      gameId: 'g2',
      count: 0,
    });
  });

  it('should propagate errors from use case', async () => {
    const error = new Error('db down');
    mockGetJoinableAnnouncementCount.execute.mockRejectedValue(error);

    await expect(gateway.handleJoinableCountChanged({ gameId: 'g3' })).rejects.toThrow(error);
  });
});
