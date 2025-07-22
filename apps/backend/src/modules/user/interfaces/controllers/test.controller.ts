import { Body, Controller, Get, Logger, Param, Post } from '@nestjs/common';
import { TestUseCase } from '../../application/use-cases/test.use-case';
import { ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { IGDBService } from '../../../../shared/infrastructure/external/igdb/igdb.service';

export class CreateCodeDto {
  @ApiProperty({
    description: 'Code à créer',
    example: 'ABC123',
    minLength: 1,
  })
  @IsString()
  @IsNotEmpty()
  code: string;
}

export class CodeResponseDto {
  @ApiProperty({
    description: 'Code créé',
    example: 'GAME_ABC123',
  })
  code: string;
}

@ApiTags('Test CLEAN')
@Controller('clean-test')
export class TestController {
  private readonly logger = new Logger(TestController.name);

  constructor(
    private readonly testUseCase: TestUseCase,
    private readonly igdbService: IGDBService
  ) {}

  @Post()
  async createCode(@Body() code: CreateCodeDto): Promise<CodeResponseDto> {
    try {
      return await this.testUseCase.execute(code);
    } catch (error) {
      this.logger.error(error);
    }
  }

  @Get('test-igdb/:search')
  async testIGDB(@Param('search') search: string) {
    try {
      return await this.igdbService.searchGames({
        search: search,
        limit: 2,
      });
    } catch (error) {
      return { error: error.message };
    }
  }

  @Get('igdb/:id')
  async testIGDBById(@Param('id') id: string) {
    const igdbId = parseInt(id, 10);
    return this.igdbService.getGameById(igdbId);
  }
}
