import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../shared/infrastructure/http/decorators/public.decorator';

@ApiTags('Test')
@Controller('test')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @Get()
  getData(): { message: string } {
    return this.appService.getData();
  }

  @Public()
  @Get('text')
  getText(): string {
    return 'Hello, this is a test endpoint!';
  }
}
