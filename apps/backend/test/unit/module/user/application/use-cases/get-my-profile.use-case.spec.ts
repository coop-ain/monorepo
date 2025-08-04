import { Test } from '@nestjs/testing';
import { GetMyProfileUseCase } from '../../../../../../src/modules/user/application/use-cases/get-my-profile.use-case';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../../../../../../src/modules/user/domain/ports/user.repository.interface';
import { UserDto } from '../../../../../../src/modules/user/application/dto/user.dto';
import { UserException } from '../../../../../../src/modules/user/domain/exceptions/user.exceptions';
import { User } from '../../../../../../src/modules/user/domain/entities/user.entity';

describe('GetMyProfileUseCase', () => {
  let useCase: GetMyProfileUseCase;
  let mockUserRepository: jest.Mocked<IUserRepository>;

  const mockUser = new User(
    'user-123',
    'discord-123',
    'TestUser',
    'GlobalName',
    '1234',
    'avatar-url',
    'user@example.com',
    'Short description',
    true,
    Date.now(),
    Date.now()
  );

  beforeEach(async () => {
    mockUserRepository = {
      findById: jest.fn(),
      // autres méthodes si nécessaire (non utilisées ici)
    } as any;

    const moduleRef = await Test.createTestingModule({
      providers: [GetMyProfileUseCase, { provide: USER_REPOSITORY, useValue: mockUserRepository }],
    }).compile();

    useCase = moduleRef.get(GetMyProfileUseCase);
  });

  it('should return a UserDto if user exists', async () => {
    mockUserRepository.findById.mockResolvedValueOnce(mockUser);

    const result = await useCase.execute('user-123');

    expect(mockUserRepository.findById).toHaveBeenCalledWith('user-123');
    expect(result).toEqual(UserDto.fromEntity(mockUser));
  });

  it('should throw UserException.notFound if user does not exist', async () => {
    mockUserRepository.findById.mockResolvedValueOnce(null);

    await expect(useCase.execute('user-404')).rejects.toThrow(UserException.notFound('user-404'));
  });
});
