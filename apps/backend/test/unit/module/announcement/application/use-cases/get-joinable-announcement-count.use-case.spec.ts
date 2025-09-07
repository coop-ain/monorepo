import { GetJoinableAnnouncementCountUseCase } from '../../../../../../src/modules/announcement/application/use-cases/get-joinable-announcement-count.use-case';
import { IAnnouncementQueryHandler } from '../../../../../../src/modules/announcement/application/ports/announcement-query.handler';

describe('GetJoinableAnnouncementCountUseCase', () => {
  let useCase: GetJoinableAnnouncementCountUseCase;
  let mockQueryHandler: jest.Mocked<IAnnouncementQueryHandler>;

  beforeEach(() => {
    const partialMock: Partial<jest.Mocked<IAnnouncementQueryHandler>> = {
      countJoinableAnnouncements: jest.fn(),
    };

    mockQueryHandler = partialMock as jest.Mocked<IAnnouncementQueryHandler>;
    useCase = new GetJoinableAnnouncementCountUseCase(mockQueryHandler);
  });

  it('should return the count from the query handler', async () => {
    mockQueryHandler.countJoinableAnnouncements.mockResolvedValue(7);

    const result = await useCase.execute('game1');

    expect(mockQueryHandler.countJoinableAnnouncements).toHaveBeenCalledWith('game1');
    expect(result).toBe(7);
  });

  it('should return 0 if no announcements', async () => {
    mockQueryHandler.countJoinableAnnouncements.mockResolvedValue(0);

    const result = await useCase.execute('game2');

    expect(result).toBe(0);
  });

  it('should propagate errors from the query handler', async () => {
    const error = new Error('db failure');
    mockQueryHandler.countJoinableAnnouncements.mockRejectedValue(error);

    await expect(useCase.execute('game3')).rejects.toThrow(error);
  });
});
