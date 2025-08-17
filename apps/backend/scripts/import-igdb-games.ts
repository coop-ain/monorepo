import { NestFactory } from '@nestjs/core';
import { IGDBService } from '../src/modules/game/infrastructure/external/igdb/igdb.service';
import { PrismaGameRepository } from '../src/modules/game/infrastructure/persistance/database/postgres/repositories/game.repository';
import { IgdbGameMapper } from '../src/modules/game/infrastructure/external/igdb/igdb-game.mapper';
import { AppModule } from '../src/app/app.module';

/**
 * Script d'import des jeux IGDB en base de données
 *
 * Ce script récupère tous les jeux multijoueurs disponibles sur IGDB et les importe
 * dans la base PostgreSQL via upsert (pas de doublons).
 *
 * Usage:
 *   npx ts-node scripts/import-games.ts
 *
 * Ou sur Clever Cloud:
 *   clever run app_nomappbackend "cd apps/backend && npx ts-node scripts/import-games.ts"
 *
 * Variables d'env requises:
 *   - POSTGRES_URL
 *   - IGDB_ACCESS_TOKEN
 *   - IGDB_CLIENT_ID
 *
 * @author SHIL
 * @since 2025-08-17
 */
async function importGames(): Promise<void> {
  console.log('Démarrage import IGDB...');

  const app = await NestFactory.createApplicationContext(AppModule);
  const igdb = app.get(IGDBService);
  const repo = app.get(PrismaGameRepository);

  let offset = 0;
  let total = 0;
  let imported = 0;

  do {
    const result = await igdb.searchGames({ search: '', limit: 500, offset });
    if (!total) {
      total = result.total;
      console.log(`Total à importer: ${total} jeux`);
    }

    for (const game of result.data) {
      try {
        await repo.save(IgdbGameMapper.toDomain(game));
        imported++;
      } catch (error) {
        console.error(`Erreur: ${game.name} - ${error.message}`);
      }
    }

    offset += 500;
    console.log(`${imported}/${total} jeux importés (${Math.round((imported / total) * 100)}%)`);
    await new Promise(r => setTimeout(r, 1000));
  } while (offset < total);

  console.log(`Import terminé! ${imported}/${total} jeux importés`);
  await app.close();
}

importGames().catch(console.error);
