import { GetMyProfileUseCase } from '../../../application/use-cases/get-my-profile.use-case';
import {
  ConnectedUser,
  GetConnectedUser,
} from '../../../../../shared/infrastructure/http/decorators/get-connected-user.decorator';
import { UserDto } from '../../../application/dto/user.dto';
import { Controller, Get, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Users')
@Controller('users')
export class UserController {
  constructor(private readonly getMyProfileUseCase: GetMyProfileUseCase) {}

  @Get('@me')
  @ApiOperation({ summary: 'Get the profile of the connected user' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the connected user profile',
    type: UserDto,
  })
  async getUser(@GetConnectedUser() connectedUser: ConnectedUser): Promise<UserDto> {
    try {
      return await this.getMyProfileUseCase.execute(connectedUser.id);
    } catch (Exception) {
      console.log(Exception);
    }
  }
}
