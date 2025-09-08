import { Test } from '@nestjs/testing';
import { ExportMyDataUseCase } from '../../../../../../src/modules/user/application/use-cases/export-my-data.use-case';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../../../../../../src/modules/user/domain/ports/user.repository.interface';
import { UserException } from '../../../../../../src/modules/user/domain/exceptions/user.exceptions';

describe('ExportMyDataUseCase', () => {
  let useCase: ExportMyDataUseCase;
  let userRepoMock: Partial<IUserRepository>;

  const existingUser = {
    id: 'u1',
    username: 'john',
    email: 'john@example.com',
  };

  const exportData = { games: ['g1', 'g2'], settings: { theme: 'dark' } };

  beforeEach(async () => {
    userRepoMock = {
      findById: jest.fn().mockResolvedValue({ ...existingUser }),
      exportUserData: jest.fn().mockResolvedValue(exportData),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [ExportMyDataUseCase, { provide: USER_REPOSITORY, useValue: userRepoMock }],
    }).compile();

    useCase = moduleRef.get(ExportMyDataUseCase);
  });

  it('should export user data successfully', async () => {
    const result = await useCase.execute('u1');

    expect(userRepoMock.findById).toHaveBeenCalledWith('u1');
    expect(userRepoMock.exportUserData).toHaveBeenCalledWith('u1');
    expect(result).toEqual(exportData);
  });

  it('should throw if user does not exist', async () => {
    (userRepoMock.findById as jest.Mock).mockResolvedValueOnce(null);

    await expect(useCase.execute('unknown')).rejects.toThrow(UserException.notFound('unknown'));

    expect(userRepoMock.exportUserData).not.toHaveBeenCalled();
  });

  it('should handle export returning empty object', async () => {
    (userRepoMock.exportUserData as jest.Mock).mockResolvedValueOnce({});

    const result = await useCase.execute('u1');

    expect(result).toEqual({});
    expect(userRepoMock.exportUserData).toHaveBeenCalledWith('u1');
  });

  // edge case: export fails at repository level
  it('should propagate error if exportUserData fails', async () => {
    (userRepoMock.exportUserData as jest.Mock).mockRejectedValueOnce(new Error('fail'));

    await expect(useCase.execute('u1')).rejects.toThrow(new Error('fail'));
  });

  // edge case: multiple calls with same user
  it('should allow multiple exports for same user', async () => {
    const result1 = await useCase.execute('u1');
    const result2 = await useCase.execute('u1');

    expect(result1).toEqual(result2);
    expect(userRepoMock.exportUserData).toHaveBeenCalledTimes(2);
  });
});
