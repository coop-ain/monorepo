import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Test')
@Controller('test')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getData() {
    console.log('test2');
    return this.appService.getData();
  }

  @Get('text')
  getText() {
    return 'Hello, this is a test endpoint!';
  }
}
