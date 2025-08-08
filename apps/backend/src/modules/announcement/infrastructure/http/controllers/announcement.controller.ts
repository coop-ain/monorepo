import { Body, Controller, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AnnouncementWithRelationsDto } from '../../../application/dto/announcement-with-relations.dto';
import { CreateAnnouncementDto } from '../../../application/dto/create-announcement.dto';
import { PostAnnouncementUseCase } from '../../../application/use-cases/post-announcement.use-case';
import { Public } from '../../../../../shared/infrastructure/http/decorators/public.decorator';
import { UpdateAnnouncementUseCase } from '../../../application/use-cases/update-announcement.use-case';
import { UpdateAnnouncementDto } from '../../../application/dto/update-announcement.dto';

@ApiTags('Announcements')
@Controller('announcements')
@ApiBearerAuth()
export class AnnouncementController {
  constructor(
    private readonly postAnnouncementUseCase: PostAnnouncementUseCase,
    private readonly updateAnnouncementUseCase: UpdateAnnouncementUseCase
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
}
