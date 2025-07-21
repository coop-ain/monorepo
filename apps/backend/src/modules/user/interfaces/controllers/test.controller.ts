import { Body, Controller, Logger, Post } from '@nestjs/common';
import { TestUseCase } from '../../application/use-cases/test.use-case';
import { ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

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

  constructor(private readonly testUseCase: TestUseCase) {}

  @Post()
  async createCode(@Body() code: CreateCodeDto): Promise<CodeResponseDto> {
    try {
      return await this.testUseCase.execute(code);
    } catch (error) {
      this.logger.error(error);
    }
  }
}
