import { Test } from '@nestjs/testing';
import { GetMyLibraryUseCase } from '../../../../../../src/modules/user/application/use-cases/get-my-library.use-case';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../../../../../../src/modules/user/domain/ports/user.repository.interface';
import { User } from '../../../../../../src/modules/user/domain/entities/user.entity';
import { UserException } from '../../../../../../src/modules/user/domain/exceptions/user.exceptions';
import { BadRequestException } from '@nestjs/common';
import { GameLightDto } from '../../../../../../src/modules/game/application/dtos/game-light.dto';
import {
  ILibraryQueryHandler,
  LIBRARY_QUERY_HANDLER,
} from '../../../../../../src/modules/user/application/ports/library-query.handler';

describe('GetMyLibraryUseCase', () => {
  let useCase: GetMyLibraryUseCase;
  let mockUserRepository: jest.Mocked<IUserRepository>;
  let mockLibraryQueryHandler: jest.Mocked<ILibraryQueryHandler>;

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
    } as any;

    mockLibraryQueryHandler = {
      findUserLibrary: jest.fn(),
    } as any;

    const moduleRef = await Test.createTestingModule({
      providers: [
        GetMyLibraryUseCase,
        { provide: USER_REPOSITORY, useValue: mockUserRepository },
        { provide: LIBRARY_QUERY_HANDLER, useValue: mockLibraryQueryHandler },
      ],
    }).compile();

    useCase = moduleRef.get(GetMyLibraryUseCase);
  });

  it('should return mapped games from user library', async () => {
    const options = { limit: 10, offset: 0 };
    const mockGames: GameLightDto[] = [
      {
        id: 'game-1',
        igdbId: 111,
        name: 'Game One',
        coverUrl: 'cover1.png',
        isInUserLibrary: true,
        nbActiveAnnouncements: 3,
      },
    ];

    const mockPaginatedResult = {
      total: 1,
      data: mockGames,
      page: 1,
      limit: options.limit,
      offset: options.offset,
      totalPages: 1,
      hasMore: false,
    };

    mockUserRepository.findById.mockResolvedValueOnce(mockUser);
    mockLibraryQueryHandler.findUserLibrary.mockResolvedValueOnce(mockPaginatedResult);

    const result = await useCase.execute('user-123', options);

    expect(mockUserRepository.findById).toHaveBeenCalledWith('user-123');
    expect(mockLibraryQueryHandler.findUserLibrary).toHaveBeenCalledWith('user-123', options);
    expect(result).toEqual(mockPaginatedResult);
  });

  it('should throw BadRequestException for invalid user ID (empty)', async () => {
    await expect(useCase.execute('', { limit: 10, offset: 0 })).rejects.toThrow(
      new BadRequestException('Invalid user ID')
    );
  });

  it('should throw BadRequestException for invalid user ID (too short)', async () => {
    await expect(useCase.execute('123', { limit: 10, offset: 0 })).rejects.toThrow(
      new BadRequestException('Invalid user ID')
    );
  });

  it('should throw BadRequestException for invalid user ID (non-string)', async () => {
    await expect(useCase.execute(null as any, { limit: 10, offset: 0 })).rejects.toThrow(
      new BadRequestException('Invalid user ID')
    );
  });

  it('should throw UserException.notFound if user does not exist', async () => {
    mockUserRepository.findById.mockResolvedValueOnce(null);

    await expect(useCase.execute('user-404', { limit: 10, offset: 0 })).rejects.toThrow(
      UserException.notFound('user-404')
    );
  });

  it('should handle empty library result', async () => {
    const options = { limit: 10, offset: 0 };
    const emptyResult = {
      total: 0,
      data: [],
      page: 1,
      limit: options.limit,
      offset: options.offset,
      totalPages: 0,
      hasMore: false,
    };

    mockUserRepository.findById.mockResolvedValueOnce(mockUser);
    mockLibraryQueryHandler.findUserLibrary.mockResolvedValueOnce(emptyResult);

    const result = await useCase.execute('user-123', options);
    expect(result).toEqual(emptyResult);
  });

  it('should work with games having 0 active announcements', async () => {
    const options = { limit: 5, offset: 0 };
    const mockGames: GameLightDto[] = [
      {
        id: 'game-2',
        igdbId: 222,
        name: 'Game Two',
        coverUrl: 'cover2.png',
        isInUserLibrary: true,
        nbActiveAnnouncements: 0,
      },
    ];

    const mockPaginatedResult = {
      total: 1,
      data: mockGames,
      page: 1,
      limit: options.limit,
      offset: options.offset,
      totalPages: 1,
      hasMore: false,
    };

    mockUserRepository.findById.mockResolvedValueOnce(mockUser);
    mockLibraryQueryHandler.findUserLibrary.mockResolvedValueOnce(mockPaginatedResult);

    const result = await useCase.execute('user-123', options);
    expect(result.data[0].nbActiveAnnouncements).toBe(0);
  });
});
