import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { IGDBService } from './igdb.service';

@Module({
  imports: [HttpModule],
  providers: [IGDBService],
  exports: [IGDBService],
})
export class IGDBModule {}
