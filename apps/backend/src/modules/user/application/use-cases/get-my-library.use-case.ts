import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { IUserRepository, USER_REPOSITORY } from '../../domain/ports/user.repository.interface';
import { UserException } from '../../domain/exceptions/user.exceptions';
import { PaginationResponseDto } from '../../../../shared/application/dto/pagination-response.dto';
import { GameLightDto } from '../../../game/application/dtos/game-light.dto';
import { ILibraryQueryHandler, LIBRARY_QUERY_HANDLER } from '../ports/library-query.handler';

@Injectable()
export class GetMyLibraryUseCase {
  constructor(
    @Inject(LIBRARY_QUERY_HANDLER)
    private readonly libraryQueryRepository: ILibraryQueryHandler,
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository
  ) {}

  async execute(
    userId: string,
    options: { limit: number; offset: number }
  ): Promise<PaginationResponseDto<GameLightDto>> {
    if (!userId || typeof userId !== 'string' || userId.length < 5) {
      throw new BadRequestException('Invalid user ID');
    }

    const user = await this.userRepository.findById(userId);
    if (!user) throw UserException.notFound(userId);

    return await this.libraryQueryRepository.findUserLibrary(userId, options);
  }
}
