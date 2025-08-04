import { Inject, Injectable } from '@nestjs/common';
import { IUserRepository, USER_REPOSITORY } from '../../domain/ports/user.repository.interface';
import { UserException } from '../../domain/exceptions/user.exceptions';
import { UserDto } from '../dto/user.dto';

@Injectable()
export class GetMyProfileUseCase {
  constructor(@Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository) {}

  async execute(userId: string): Promise<UserDto> {
    const existingUser = await this.userRepository.findById(userId);
    if (existingUser) return UserDto.fromEntity(existingUser);
    throw UserException.notFound(userId);
  }
}
