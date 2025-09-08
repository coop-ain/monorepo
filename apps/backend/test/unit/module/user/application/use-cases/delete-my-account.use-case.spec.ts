import { Test } from '@nestjs/testing';
import { DeleteMyAccountUseCase } from '../../../../../../src/modules/user/application/use-cases/delete-my-account.use-case';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../../../../../../src/modules/user/domain/ports/user.repository.interface';
import { UserException } from '../../../../../../src/modules/user/domain/exceptions/user.exceptions';

describe('DeleteMyAccountUseCase', () => {
  let useCase: DeleteMyAccountUseCase;
  let userRepoMock: Partial<IUserRepository>;

  const existingUser = {
    id: 'u1',
    username: 'john',
    email: 'john@example.com',
  };

  beforeEach(async () => {
    userRepoMock = {
      findById: jest.fn().mockResolvedValue({ ...existingUser }),
      delete: jest.fn().mockResolvedValue(undefined),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [DeleteMyAccountUseCase, { provide: USER_REPOSITORY, useValue: userRepoMock }],
    }).compile();

    useCase = moduleRef.get(DeleteMyAccountUseCase);
  });

  it('should delete user successfully', async () => {
    await useCase.execute('u1');

    expect(userRepoMock.findById).toHaveBeenCalledWith('u1');
    expect(userRepoMock.delete).toHaveBeenCalledWith('u1');
  });

  it('should throw if user does not exist', async () => {
    (userRepoMock.findById as jest.Mock).mockResolvedValueOnce(null);

    await expect(useCase.execute('unknown')).rejects.toThrow(UserException.notFound('unknown'));
    expect(userRepoMock.delete).not.toHaveBeenCalled();
  });

  it('should handle multiple calls independently', async () => {
    await useCase.execute('u1');
    await useCase.execute('u1');

    expect(userRepoMock.delete).toHaveBeenCalledTimes(2);
  });

  it('should ignore delete if findById returns unexpected object', async () => {
    (userRepoMock.findById as jest.Mock).mockResolvedValueOnce({});

    await expect(useCase.execute('u1')).resolves.toBeUndefined();
    expect(userRepoMock.delete).toHaveBeenCalledWith('u1');
  });
});
