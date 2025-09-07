import { Inject, Injectable } from '@nestjs/common';
import { IUserRepository, USER_REPOSITORY } from '../../domain/ports/user.repository.interface';
import { UserException } from '../../domain/exceptions/user.exceptions';
import { UserDto } from '../dto/user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';

@Injectable()
export class UpdateMyProfileUseCase {
  constructor(@Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository) {}

  async execute(userId: string, updateData: UpdateUserDto): Promise<UserDto> {
    const existingUser = await this.userRepository.findById(userId);
    if (!existingUser) {
      throw UserException.notFound(userId);
    }

    if (updateData.description !== undefined) {
      existingUser.description = updateData.description;
    }

    if (updateData.isStreamer !== undefined) {
      existingUser.isStreamer = updateData.isStreamer;
    }

    const updatedUser = await this.userRepository.update(userId, existingUser);
    return UserDto.fromEntity(updatedUser);
  }
}
