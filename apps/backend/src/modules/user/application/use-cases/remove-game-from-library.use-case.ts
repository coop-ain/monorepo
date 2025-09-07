import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  GAME_REPOSITORY,
  IGameRepository,
} from '../../../game/domain/ports/game.repository.interface';
import { GameException } from '../../../game/domain/exceptions/game.exceptions';
import { IUserRepository, USER_REPOSITORY } from '../../domain/ports/user.repository.interface';
import { UserException } from '../../domain/exceptions/user.exceptions';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class RemoveGameFromLibraryUseCase {
  constructor(
    @Inject(GAME_REPOSITORY)
    private readonly gameRepository: IGameRepository,
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async execute(userId: string, gameId: string): Promise<void> {
    if (!userId || typeof userId !== 'string' || userId.length < 5) {
      throw new BadRequestException('Invalid user ID');
    }

    if (!gameId || typeof gameId !== 'string' || gameId.length < 5) {
      throw new BadRequestException('Invalid game ID');
    }

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw UserException.notFound(userId);
    }

    const game = await this.gameRepository.findById(gameId);
    if (!game) {
      throw GameException.notFound(gameId);
    }

    const alreadyExists = await this.gameRepository.isGameInLibrary(userId, gameId);
    if (!alreadyExists) return;

    await this.gameRepository.removeGameFromLibrary(userId, gameId);
    this.eventEmitter.emit('user.library.game_removed', { userId, gameId });
  }
}
