import { Inject, Injectable } from '@nestjs/common';
import { IUserRepository, USER_REPOSITORY } from '../../domain/ports/user.repository.interface';
import { UserException } from '../../domain/exceptions/user.exceptions';

@Injectable()
export class ExportMyDataUseCase {
  constructor(@Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository) {}

  async execute(userId: string): Promise<object> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw UserException.notFound(userId);
    }

    return this.userRepository.exportUserData(userId);
  }
}
