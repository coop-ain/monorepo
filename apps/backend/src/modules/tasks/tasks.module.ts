import { Module } from '@nestjs/common';
import { GameModule } from '../game/game.module';
import { TasksService } from './tasks.service';
import { ImportIgdbGamesCommand } from './commands/import-igdb-games.command';
import { IGDBModule } from '../game/infrastructure/external/igdb/igdb.module';

@Module({
  imports: [GameModule, IGDBModule],
  providers: [TasksService, ImportIgdbGamesCommand],
  exports: [TasksService],
})
export class TasksModule {}
