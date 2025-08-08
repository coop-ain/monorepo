import { Body, Controller, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AnnouncementWithRelationsDto } from '../../../application/dto/announcement-with-relations.dto';
import { CreateAnnouncementDto } from '../../../application/dto/create-announcement.dto';
import { PostAnnouncementUseCase } from '../../../application/use-cases/post-announcement.use-case';
import { Public } from '../../../../../shared/infrastructure/http/decorators/public.decorator';
import { UpdateAnnouncementUseCase } from '../../../application/use-cases/update-announcement.use-case';
import { UpdateAnnouncementDto } from '../../../application/dto/update-announcement.dto';
import { JoinAnnouncementUseCase } from '../../../application/use-cases/join-announcement.use-case';

@ApiTags('Announcements')
@Controller('announcements')
@ApiBearerAuth()
export class AnnouncementController {
  constructor(
    private readonly postAnnouncementUseCase: PostAnnouncementUseCase,
    private readonly updateAnnouncementUseCase: UpdateAnnouncementUseCase,
    private readonly joinAnnouncementUseCase: JoinAnnouncementUseCase
  ) {}

  @Public()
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
    @Body() createAnnouncementDto: CreateAnnouncementDto
  ): Promise<AnnouncementWithRelationsDto> {
    return await this.postAnnouncementUseCase.execute(
      createAnnouncementDto,
      'cme30j7fd001ei5gc4ubnzdl6'
    );
  }

  @Public()
  @Patch(':id')
  @ApiOperation({ summary: 'Update announcement' })
  async updateAnnouncement(
    @Param('id') id: string,
    @Body() updateDto: UpdateAnnouncementDto
  ): Promise<AnnouncementWithRelationsDto> {
    return this.updateAnnouncementUseCase.execute(id, updateDto, 'cme30j7fd001ei5gc4ubnzdl6');
  }

  @Public()
  @Post(':id/join/:callerId')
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
    @Param('callerId') callerId: string
  ): Promise<AnnouncementWithRelationsDto> {
    return await this.joinAnnouncementUseCase.execute(announcementId, callerId);
  }
}
