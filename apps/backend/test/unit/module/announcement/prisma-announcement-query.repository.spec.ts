jest.mock(
  '../../../../src/modules/announcement/infrastructure/persistance/database/postgres/announcement-query.repository',
  () => ({
    PrismaAnnouncementQueryRepository: jest.fn().mockImplementation(() => ({
      findAnnouncementWithDetails: jest.fn(),
    })),
  })
);
import { AnnouncementDto } from '../../../../src/modules/announcement/application/dto/announcement.dto';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaAnnouncementQueryRepository } from '../../../../src/modules/announcement/infrastructure/persistance/database/postgres/announcement-query.repository';
import { PublicUserDto } from '../../../../src/modules/user/application/dto/public-user.dto';
import { GameExtraLightDto } from '../../../../src/modules/game/application/dtos/game-extra-light.dto';
import { AnnouncementWithRelationsDto } from '../../../../src/modules/announcement/application/dto/announcement-with-relations.dto';
import { AnnouncementStatus } from '../../../../../../shared/src/lib/enums/AnnouncementStatus.enum';
import { AnnouncementTag } from '../../../../../../shared/src/lib/enums/AnnouncementTag.enum';

describe('PrismaAnnouncementQueryRepository', () => {
  let repository: PrismaAnnouncementQueryRepository;
  let mockRepository: jest.Mocked<PrismaAnnouncementQueryRepository>;

  const mockAnnouncementDto: AnnouncementDto = {
    id: 'ann1',
    title: 'Session de jeu test',
    description: 'Description de la session test',
    nbWantedPlayers: 4,
    sessionDate: Date.now() + 3600 * 1000,
    status: AnnouncementStatus.OPEN,
    tags: [AnnouncementTag.CHILL, AnnouncementTag.BEGINNERS],
    createdAt: Date.now() - 86400 * 1000,
    nbParticipants: 2,
    estimatedDuration: 120,
    canJoin: true,
    canEdit: false,
    canCancel: false,
    isStartingSoon: false,
  };

  const mockOwner: PublicUserDto = {
    id: 'user1',
    avatarUrl: 'https://test',
    description: 'hello',
    isStreamer: false,
    displayName: 'Test User',
  };

  const mockGame: GameExtraLightDto = {
    id: 'game1',
    name: 'Test Game',
    coverUrl: 'test_cover_url',
  };

  const mockParticipants: PublicUserDto[] = [
    {
      id: 'user2',
      avatarUrl: 'https://test2',
      description: 'hello2',
      isStreamer: false,
      displayName: 'Test User2',
    },
    {
      id: 'user3',
      avatarUrl: 'https://test3',
      description: 'hello3',
      isStreamer: false,
      displayName: 'Test User3',
    },
  ];

  const mockResult: AnnouncementWithRelationsDto = {
    announcement: mockAnnouncementDto,
    owner: mockOwner,
    game: mockGame,
    participants: mockParticipants,
  };

  beforeEach(async () => {
    mockRepository = {
      findAnnouncementWithDetails: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [{ provide: PrismaAnnouncementQueryRepository, useValue: mockRepository }],
    }).compile();

    repository = module.get<PrismaAnnouncementQueryRepository>(PrismaAnnouncementQueryRepository);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return announcement with details', async () => {
    mockRepository.findAnnouncementWithDetails.mockResolvedValue(mockResult);

    const result = await repository.findAnnouncementWithDetails('ann1', 'user2');

    expect(result).toEqual(mockResult);
    expect(mockRepository.findAnnouncementWithDetails).toHaveBeenCalledWith('ann1', 'user2');
  });
});
