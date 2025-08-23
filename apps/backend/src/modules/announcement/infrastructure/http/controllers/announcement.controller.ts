import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AnnouncementWithRelationsDto } from '../../../application/dto/announcement-with-relations.dto';
import { CreateAnnouncementDto } from '../../../application/dto/create-announcement.dto';
import { PostAnnouncementUseCase } from '../../../application/use-cases/post-announcement.use-case';
import { Public } from '../../../../../shared/infrastructure/http/decorators/public.decorator';
import { UpdateAnnouncementUseCase } from '../../../application/use-cases/update-announcement.use-case';
import { UpdateAnnouncementDto } from '../../../application/dto/update-announcement.dto';
import { JoinAnnouncementUseCase } from '../../../application/use-cases/join-announcement.use-case';
import { LeaveAnnouncementUseCase } from '../../../application/use-cases/leave-announcement.use-case';
import { PaginationResponseDto } from '../../../../../shared/application/dto/pagination-response.dto';
import { AnnouncementFiltersDto } from '../../../application/dto/announcement-filters.dto';
import { GetGameAnnouncementsUseCase } from '../../../application/use-cases/get-game-announcements.use-case';
import { GetMyJoinedAnnouncementsUseCase } from '../../../application/use-cases/get-my-joined-announcements.use-case';
import { GetMyPostedAnnouncementsUseCase } from '../../../application/use-cases/get-my-posted-announcements.use-case';
import { CancelAnnouncementUseCase } from '../../../application/use-cases/cancel-announcement.use-case';
import { OptionalJwtCookieGuard } from '../../../../../shared/infrastructure/http/guards/optional-jwt-cookie.guard';
import { GetOptionalUser } from '../../../../../shared/infrastructure/http/decorators/get-optional-connected-user.decorator';
import {
  ConnectedUser,
  GetConnectedUser,
} from '../../../../../shared/infrastructure/http/decorators/get-connected-user.decorator';
import { AnnouncementLightDto } from '../../../application/dto/announcement-light.dto';
import { GetAnnouncementDetailsUseCase } from '../../../application/use-cases/get-announcement-details.use-case';
import { DiscordBotService } from '../../external/discord/discord-bot.service';

@ApiTags('Announcements')
@Controller('announcements')
export class AnnouncementController {
  constructor(
    private readonly postAnnouncementUseCase: PostAnnouncementUseCase,
    private readonly updateAnnouncementUseCase: UpdateAnnouncementUseCase,
    private readonly joinAnnouncementUseCase: JoinAnnouncementUseCase,
    private readonly leaveAnnouncementUseCase: LeaveAnnouncementUseCase,
    private readonly getGameAnnouncementsUseCase: GetGameAnnouncementsUseCase,
    private readonly getMyJoinedAnnouncementsUseCase: GetMyJoinedAnnouncementsUseCase,
    private readonly getMyPostedAnnouncementsUseCase: GetMyPostedAnnouncementsUseCase,
    private readonly cancelAnnouncementUseCase: CancelAnnouncementUseCase,
    private readonly getAnnouncementDetaisUseCase: GetAnnouncementDetailsUseCase,
    private readonly discordBotService: DiscordBotService
  ) {}

  @Public()
  @UseGuards(OptionalJwtCookieGuard)
  @Get(':id')
  @ApiOperation({
    summary: 'Get announcement details',
  })
  @ApiParam({
    name: 'id',
    description: 'Announcement ID',
    example: 'cme30j0pr0000i5gchixwk2qu',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved announcement',
    type: AnnouncementWithRelationsDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Announcement not found',
  })
  async getAnnouncementDetails(
    @Param('id') id: string,
    @GetOptionalUser() user?: ConnectedUser
  ): Promise<AnnouncementWithRelationsDto> {
    return await this.getAnnouncementDetaisUseCase.execute(id, user ? user.id : undefined);
  }

  @Public()
  @UseGuards(OptionalJwtCookieGuard)
  @Get('game/:gameId')
  @ApiOperation({
    summary: 'Get announcements for a specific game',
    description: 'Retrieve paginated announcements for a game with optional filters',
  })
  @ApiParam({
    name: 'gameId',
    description: 'Game ID',
    example: 'cme30j0pr0000i5gchixwk2qu',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved game announcements',
    type: PaginationResponseDto<AnnouncementLightDto>,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid filters or pagination parameters',
  })
  async getGameAnnouncements(
    @Param('gameId') gameId: string,
    @Query() filters: AnnouncementFiltersDto,
    @GetOptionalUser() user?: ConnectedUser
  ): Promise<PaginationResponseDto<AnnouncementLightDto>> {
    return await this.getGameAnnouncementsUseCase.execute(
      gameId,
      filters,
      user ? user.id : undefined
    );
  }

  @Get('my/joined')
  @ApiOperation({
    summary: 'Get my joined announcements',
    description: 'Retrieve paginated announcements where the current user is a participant',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved joined announcements',
    type: PaginationResponseDto<AnnouncementLightDto>,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User not authenticated',
  })
  async getMyJoinedAnnouncements(
    @Query() filters: AnnouncementFiltersDto,
    @GetConnectedUser() connectedUser: ConnectedUser
  ): Promise<PaginationResponseDto<AnnouncementLightDto>> {
    return await this.getMyJoinedAnnouncementsUseCase.execute(connectedUser.id, filters);
  }

  @Get('my/posted')
  @ApiOperation({
    summary: 'Get my posted announcements',
    description: 'Retrieve paginated announcements where the current user is the owner',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved posted announcements',
    type: PaginationResponseDto<AnnouncementLightDto>,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User not authenticated',
  })
  async getMyPostedAnnouncements(
    @Query() filters: AnnouncementFiltersDto,
    @GetConnectedUser() connectedUser: ConnectedUser
  ): Promise<PaginationResponseDto<AnnouncementLightDto>> {
    return await this.getMyPostedAnnouncementsUseCase.execute(connectedUser.id, filters);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new announcement',
    description:
      'Create a new gaming session announcement. The user will automatically be set as the owner.',
  })
  @ApiCreatedResponse({
    description: 'Announcement created successfully',
    type: AnnouncementWithRelationsDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data or business rules violation',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User not authenticated',
  })
  async createAnnouncement(
    @Body() createAnnouncementDto: CreateAnnouncementDto,
    @GetConnectedUser() connectedUser: ConnectedUser
  ): Promise<AnnouncementWithRelationsDto> {
    return await this.postAnnouncementUseCase.execute(createAnnouncementDto, connectedUser.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update announcement' })
  async updateAnnouncement(
    @Param('id') id: string,
    @Body() updateDto: UpdateAnnouncementDto,
    @GetConnectedUser() connectedUser: ConnectedUser
  ): Promise<AnnouncementWithRelationsDto> {
    return this.updateAnnouncementUseCase.execute(id, updateDto, connectedUser.id);
  }

  @Patch(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Cancel an announcement',
    description:
      'Cancel an announcement (only owner can cancel, cannot cancel closed announcements)',
  })
  @ApiParam({
    name: 'id',
    description: 'Announcement ID',
    example: 'cm1abc123def456',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully cancelled the announcement',
    type: AnnouncementWithRelationsDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Announcement not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Cannot cancel this announcement (not owner or announcement already closed)',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User not authenticated',
  })
  async cancelAnnouncement(
    @Param('id') announcementId: string,
    @GetConnectedUser() connectedUser: ConnectedUser
  ): Promise<AnnouncementWithRelationsDto> {
    return await this.cancelAnnouncementUseCase.execute(announcementId, connectedUser.id);
  }

  @Post(':id/join')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Join an announcement',
    description: 'Add the current user as a participant to an announcement',
  })
  @ApiParam({
    name: 'id',
    description: 'Announcement ID',
    example: 'cm1abc123def456',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully joined the announcement',
    type: AnnouncementWithRelationsDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Announcement not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Cannot join this announcement (full, closed, already joined, etc.)',
  })
  async joinAnnouncement(
    @Param('id') announcementId: string,
    @GetConnectedUser() connectedUser: ConnectedUser
  ): Promise<AnnouncementWithRelationsDto> {
    return await this.joinAnnouncementUseCase.execute(announcementId, connectedUser.id);
  }

  @Delete(':id/leave')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Leave an announcement',
    description: 'Remove the current user from an announcement as a participant',
  })
  @ApiParam({
    name: 'id',
    description: 'Announcement ID',
    example: 'cme30xjma0003i5aw01uyzz30',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully left the announcement',
    type: AnnouncementWithRelationsDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Announcement not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Cannot leave this announcement (not a participant, announcement closed, etc.)',
  })
  async leaveAnnouncement(
    @Param('id') announcementId: string,
    @GetConnectedUser() connectedUser: ConnectedUser
  ): Promise<AnnouncementWithRelationsDto> {
    return await this.leaveAnnouncementUseCase.execute(announcementId, connectedUser.id);
  }

  @Public()
  @Post('test-discord-channel')
  async createTestDiscordChannel() {
    try {
      const channelName = `🎮 Test Session ${new Date().toLocaleTimeString()}`;
      const channelId = await this.discordBotService.createVoiceChannelWithParticipants(
        channelName,
        '177090180111532042',
        ['833762612181336104']
      );

      return {
        success: true,
        channelId,
        channelName,
        message: 'Channel Discord créé avec succès !',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }
  @Public()
  @Delete('test-discord-channel/:channelId')
  async deleteTestChannel(@Param('channelId') channelId: string) {
    try {
      await this.discordBotService.deleteVoiceChannel(channelId);
      return {
        success: true,
        channelId,
        message: 'Channel Discord supprimé avec succès !',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }
}
