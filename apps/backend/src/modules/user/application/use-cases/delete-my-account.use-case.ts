import { Inject, Injectable } from '@nestjs/common';
import { IUserRepository, USER_REPOSITORY } from '../../domain/ports/user.repository.interface';
import { UserException } from '../../domain/exceptions/user.exceptions';

@Injectable()
export class DeleteMyAccountUseCase {
  constructor(@Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository) {}

  async execute(userId: string): Promise<void> {
    const existingUser = await this.userRepository.findById(userId);
    if (!existingUser) {
      throw UserException.notFound(userId);
    }

    await this.userRepository.delete(userId);
  }
}
