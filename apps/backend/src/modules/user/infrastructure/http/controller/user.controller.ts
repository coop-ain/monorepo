import { GetMyProfileUseCase } from '../../../application/use-cases/get-my-profile.use-case';
import {
  ConnectedUser,
  GetConnectedUser,
} from '../../../../../shared/infrastructure/http/decorators/get-connected-user.decorator';
import { UserDto } from '../../../application/dto/user.dto';
import { Controller, Delete, Get, HttpCode, HttpStatus, Param, Put } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AddGameToLibraryUseCase } from '../../../application/use-cases/add-game-to-library.use-case';
import { RemoveGameFromLibraryUseCase } from '../../../application/use-cases/remove-game-from-library.use-case';

@ApiTags('Users')
@Controller('users')
export class UserController {
  constructor(
    private readonly getMyProfileUseCase: GetMyProfileUseCase,
    private readonly addGameToLibraryUseCase: AddGameToLibraryUseCase,
    private readonly removeGameFromLibraryUseCase: RemoveGameFromLibraryUseCase
  ) {}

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
  @Put('library/:gameId')
  @ApiOperation({ summary: "Add a game to user's library" })
  @ApiParam({ name: 'gameId', type: String, description: 'The ID of the game to add' })
  @ApiResponse({ status: 204, description: 'Game successfully added to user library' })
  @ApiResponse({
    status: 400,
    description: 'Invalid user ID or game ID',
  })
  @ApiResponse({ status: 404, description: 'User or game not found' })
  async addGameToLibrary(
    @GetConnectedUser() user: ConnectedUser,
    @Param('gameId') gameId: string
  ): Promise<void> {
    await this.addGameToLibraryUseCase.execute(user.id, gameId);
  }
  @Delete('library/:gameId')
  @HttpCode(204)
  @ApiOperation({ summary: "Remove a game from user's library" })
  @ApiParam({ name: 'gameId', type: String, description: 'The ID of the game to remove' })
  @ApiResponse({ status: 204, description: 'Game successfully removed from user library' })
  @ApiResponse({ status: 400, description: 'Invalid user ID or game ID' })
  @ApiResponse({ status: 404, description: 'User or game not found' })
  async removeGameFromLibrary(
    @GetConnectedUser() user: ConnectedUser,
    @Param('gameId') gameId: string
  ): Promise<void> {
    await this.removeGameFromLibraryUseCase.execute(user.id, gameId);
  }
}
