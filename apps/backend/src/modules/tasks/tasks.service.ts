import { Injectable, OnModuleInit } from '@nestjs/common';
import { ImportIgdbGamesCommand } from './commands/import-igdb-games.command';

@Injectable()
export class TasksService implements OnModuleInit {
  constructor(private readonly importIgdbGamesCommand: ImportIgdbGamesCommand) {}

  async onModuleInit(): Promise<void> {
    await this.handleStartupTasks();
  }

  private async handleStartupTasks(): Promise<void> {
    if (process.env.IGDB_FULL_IMPORT_ON_STARTUP === 'true') {
      await this.importIgdbGamesCommand.execute();
    }
  }
}
