import { GetMyProfileUseCase } from '../../../application/use-cases/get-my-profile.use-case';
import { UpdateMyProfileUseCase } from '../../../application/use-cases/update-my-profile.use-case';
import { DeleteMyAccountUseCase } from '../../../application/use-cases/delete-my-account.use-case';
import { ExportMyDataUseCase } from '../../../application/use-cases/export-my-data.use-case';
import {
  ConnectedUser,
  GetConnectedUser,
} from '../../../../../shared/infrastructure/http/decorators/get-connected-user.decorator';
import { UserDto } from '../../../application/dto/user.dto';
import { UpdateUserDto } from '../../../application/dto/update-user.dto';
import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Put,
  Query,
  Body,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags, ApiBody } from '@nestjs/swagger';
import { AddGameToLibraryUseCase } from '../../../application/use-cases/add-game-to-library.use-case';
import { RemoveGameFromLibraryUseCase } from '../../../application/use-cases/remove-game-from-library.use-case';
import { PaginationResponseDto } from '../../../../../shared/application/dto/pagination-response.dto';
import { GameLightDto } from '../../../../game/application/dtos/game-light.dto';
import { GetMyLibraryUseCase } from '../../../application/use-cases/get-my-library.use-case';

@ApiTags('Users')
@Controller('users')
export class UserController {
  constructor(
    private readonly getMyProfileUseCase: GetMyProfileUseCase,
    private readonly updateMyProfileUseCase: UpdateMyProfileUseCase,
    private readonly deleteMyAccountUseCase: DeleteMyAccountUseCase,
    private readonly addGameToLibraryUseCase: AddGameToLibraryUseCase,
    private readonly removeGameFromLibraryUseCase: RemoveGameFromLibraryUseCase,
    private readonly getMyLibraryUseCase: GetMyLibraryUseCase,
    private readonly exportMyDataUseCase: ExportMyDataUseCase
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

  @Patch('@me')
  @ApiOperation({ summary: 'Update the profile of the connected user' })
  @ApiBody({ type: UpdateUserDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the updated user profile',
    type: UserDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid user data' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async updateUser(
    @GetConnectedUser() connectedUser: ConnectedUser,
    @Body() updateUserDto: UpdateUserDto
  ): Promise<UserDto> {
    return await this.updateMyProfileUseCase.execute(connectedUser.id, updateUserDto);
  }

  @Delete('@me')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete the connected user account' })
  @ApiResponse({ status: 204, description: 'User account successfully deleted' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async deleteUser(@GetConnectedUser() connectedUser: ConnectedUser): Promise<void> {
    await this.deleteMyAccountUseCase.execute(connectedUser.id);
  }

  @Get('library')
  @ApiOperation({ summary: "Get the connected user's game library with pagination" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Returns the paginated list of games in user's library",
    type: PaginationResponseDto,
  })
  async getLibrary(
    @GetConnectedUser() user: ConnectedUser,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number
  ): Promise<PaginationResponseDto<GameLightDto>> {
    // Parse query params and provide defaults
    const limitNum = Number(limit) || 50;
    const offsetNum = Number(offset) || 0;

    return this.getMyLibraryUseCase.execute(user.id, {
      limit: limitNum,
      offset: offsetNum,
    });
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

  @Get('@me/export')
  @ApiOperation({ summary: 'Export all user data for GDPR compliance' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns all user data in JSON format',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async exportMyData(@GetConnectedUser() user: ConnectedUser): Promise<object> {
    return await this.exportMyDataUseCase.execute(user.id);
  }
}
