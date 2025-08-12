import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { IGDBService } from './igdb.service';
import { E2EIGDBService } from './igdb.service.e2e';

@Module({
  imports: [HttpModule],
  providers: [
    {
      provide: IGDBService,
      useClass: process.env.NODE_ENV === 'test' ? E2EIGDBService : IGDBService,
    },
  ],
  exports: [IGDBService],
})
export class IGDBModule {}
