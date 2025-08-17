import { Injectable, Logger } from '@nestjs/common';
import { IGDBService } from '../../game/infrastructure/external/igdb/igdb.service';
import { PrismaGameRepository } from '../../game/infrastructure/persistance/database/postgres/repositories/game.repository';
import { IgdbGameMapper } from '../../game/infrastructure/external/igdb/igdb-game.mapper';

/**
 * Commande d'import des jeux IGDB en base de données
 *
 * Récupère tous les jeux multijoueurs disponibles sur IGDB et les importe/met à jour
 * dans la base PostgreSQL via upsert (pas de doublons).
 *
 * Clever Cloud :
 * Set env variable IGDB_FULL_IMPORT_ON_STARTUP to true to run the import on startup
 * Always set IGDB_FULL_IMPORT_ON_STARTUP to false after the import is done
 */
@Injectable()
export class ImportIgdbGamesCommand {
  private readonly logger = new Logger(ImportIgdbGamesCommand.name);

  constructor(
    private readonly igdb: IGDBService,
    private readonly repo: PrismaGameRepository
  ) {}

  async execute(): Promise<void> {
    this.logger.log('Démarrage import IGDB...');

    const rateLimit = parseInt(process.env.IGDB_RATE_LIMIT_PER_SECOND) || 4;
    const delayMs = Math.ceil(1000 / Math.max(rateLimit / 2, 1));

    let offset = 0;
    let total = 0;
    let imported = 0;

    do {
      const result = await this.igdb.searchGames({ search: '', limit: 500, offset });
      if (!total) {
        total = result.total;
        this.logger.log(`Total à importer: ${total} jeux`);
      }

      for (const game of result.data) {
        try {
          await this.repo.save(IgdbGameMapper.toDomain(game));
          imported++;
        } catch (error) {
          this.logger.error(`Erreur: ${game.name} - ${error.message}`);
        }
      }

      offset += 500;
      this.logger.log(
        `${imported}/${total} jeux importés (${Math.round((imported / total) * 100)}%)`
      );
      await new Promise(r => setTimeout(r, delayMs));
    } while (offset < total);

    this.logger.log(`Import terminé! ${imported}/${total} jeux importés`);
  }
}
