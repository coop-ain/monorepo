import { Test } from '@nestjs/testing';
import { UpdateMyProfileUseCase } from '../../../../../../src/modules/user/application/use-cases/update-my-profile.use-case';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../../../../../../src/modules/user/domain/ports/user.repository.interface';
import { UserException } from '../../../../../../src/modules/user/domain/exceptions/user.exceptions';

describe('UpdateMyProfileUseCase', () => {
  let useCase: UpdateMyProfileUseCase;
  let userRepoMock: Partial<IUserRepository>;

  const existingUser = {
    id: 'u1',
    username: 'john',
    description: 'old desc',
    isStreamer: false,
  };

  beforeEach(async () => {
    userRepoMock = {
      findById: jest.fn().mockResolvedValue({ ...existingUser }),
      update: jest.fn().mockImplementation((id, user) => Promise.resolve(user)),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [UpdateMyProfileUseCase, { provide: USER_REPOSITORY, useValue: userRepoMock }],
    }).compile();

    useCase = moduleRef.get(UpdateMyProfileUseCase);
  });

  it('should update description', async () => {
    const result = await useCase.execute('u1', { description: 'new desc' } as any);

    expect(userRepoMock.findById).toHaveBeenCalledWith('u1');
    expect(userRepoMock.update).toHaveBeenCalled();
    expect(result.description).toBe('new desc');
    expect(result.isStreamer).toBe(false);
  });

  it('should update isStreamer', async () => {
    const result = await useCase.execute('u1', { isStreamer: true } as any);

    expect(result.isStreamer).toBe(true);
    expect(result.description).toBe('old desc');
  });

  it('should update both fields', async () => {
    const result = await useCase.execute('u1', { description: 'desc2', isStreamer: true } as any);

    expect(result.description).toBe('desc2');
    expect(result.isStreamer).toBe(true);
  });

  it('should throw if user not found', async () => {
    (userRepoMock.findById as jest.Mock).mockResolvedValueOnce(null);

    await expect(useCase.execute('unknown', { description: 'x' } as any)).rejects.toThrow(
      UserException.notFound('unknown')
    );
  });

  it('should ignore undefined fields', async () => {
    const result = await useCase.execute('u1', {} as any);

    expect(result.description).toBe(existingUser.description);
    expect(result.isStreamer).toBe(existingUser.isStreamer);
  });
  it('should handle null fields without overwriting', async () => {
    const result = await useCase.execute('u1', {
      description: null,
      isStreamer: null,
    } as any);

    expect(result.description).toBeNull();
    expect(result.isStreamer).toBeNull();
  });
});
