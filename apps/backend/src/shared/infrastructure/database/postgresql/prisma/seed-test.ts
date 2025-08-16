import { PrismaClient } from './generated/prisma/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log('🌱 Starting test database seeding...');

  if (process.env.NODE_ENV !== 'test') {
    throw new Error("Cette seed ne peut être exécutée qu'en environnement de test!");
  }

  await prisma.announcementParticipant.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.userLibrary.deleteMany();
  await prisma.user.deleteMany();
  await prisma.game.deleteMany();

  console.log('🧹 Existing data cleaned');

  // Utiliser les mêmes jeux que dans le service E2E IGDB mocké
  const games = await Promise.all([
    prisma.game.create({
      data: {
        igdbId: 1,
        name: 'Cyberpunk 2077',
        slug: 'cyberpunk-2077',
        summary: 'Open-world, action-adventure story set in Night City.',
        storyline: 'You play as V, a mercenary in Night City.',
        genres: ['Role-playing (RPG)', 'Shooter'],
        platforms: ['PC (Microsoft Windows)', 'PlayStation 4'],
        firstReleaseDate: 1607558400, // 2020-12-10
        totalRating: 78.0,
        totalRatingCount: 5000,
        coverUrl: 'https://images.igdb.com/igdb/image/upload/t_original/123456.jpg',
        alternativeNames: ['CP2077'],
        artworkUrls: ['https://images.igdb.com/igdb/image/upload/t_original/789012.jpg'],
        createdAt: 1607558400,
        updatedAt: 1607558400,
      },
    }),
    prisma.game.create({
      data: {
        igdbId: 2,
        name: 'The Witcher 3: Wild Hunt',
        slug: 'the-witcher-3-wild-hunt',
        summary: 'RPG set in a fantasy world with monsters and magic.',
        storyline: 'Geralt of Rivia searches for his adopted daughter Ciri.',
        genres: ['Role-playing (RPG)', 'Adventure'],
        platforms: ['PC (Microsoft Windows)', 'PlayStation 4', 'Nintendo Switch'],
        firstReleaseDate: 1431993600, // 2015-05-19
        totalRating: 93.0,
        totalRatingCount: 8000,
        coverUrl: 'https://images.igdb.com/igdb/image/upload/t_original/234567.jpg',
        alternativeNames: ['Witcher 3', 'TW3'],
        artworkUrls: [],
        createdAt: 1431993600,
        updatedAt: 1431993600,
      },
    }),
    prisma.game.create({
      data: {
        igdbId: 3,
        name: 'Elden Ring',
        slug: 'elden-ring',
        summary: 'Action RPG developed by FromSoftware.',
        storyline: 'Explore the Lands Between and become the Elden Lord.',
        genres: ['Role-playing (RPG)', "Hack and slash/Beat 'em up"],
        platforms: ['PC (Microsoft Windows)', 'PlayStation 5', 'Xbox Series X|S'],
        firstReleaseDate: 1645747200, // 2022-02-25
        totalRating: 95.0,
        totalRatingCount: 6500,
        coverUrl: 'https://images.igdb.com/igdb/image/upload/t_original/345678.jpg',
        alternativeNames: ['Elden Ring'],
        artworkUrls: [],
        createdAt: 1645747200,
        updatedAt: 1645747200,
      },
    }),
    prisma.game.create({
      data: {
        igdbId: 4,
        name: 'Minecraft',
        slug: 'minecraft',
        summary: 'Sandbox game focused on creativity and building.',
        storyline: 'Build and explore infinite procedurally generated worlds.',
        genres: ['Simulator', 'Adventure'],
        platforms: ['PC (Microsoft Windows)', 'Nintendo Switch', 'Mac'],
        firstReleaseDate: 1289433600, // 2010-11-18
        totalRating: 85.0,
        totalRatingCount: 10000,
        coverUrl: 'https://images.igdb.com/igdb/image/upload/t_original/456789.jpg',
        alternativeNames: ['MC'],
        artworkUrls: [],
        createdAt: 1289433600,
        updatedAt: 1289433600,
      },
    }),
    prisma.game.create({
      data: {
        igdbId: 5,
        name: 'Grand Theft Auto V',
        slug: 'grand-theft-auto-v',
        summary: 'Open world action-adventure game set in Los Santos.',
        storyline:
          'Three protagonists commit heists while under pressure from criminals and corrupt officials.',
        genres: ['Adventure', 'Shooter'],
        platforms: ['PC (Microsoft Windows)', 'PlayStation 4', 'PlayStation 5'],
        firstReleaseDate: 1379376000, // 2013-09-17
        totalRating: 96.0,
        totalRatingCount: 12000,
        coverUrl: 'https://images.igdb.com/igdb/image/upload/t_original/567890.jpg',
        alternativeNames: ['GTA V', 'GTA 5'],
        artworkUrls: [],
        createdAt: 1379376000,
        updatedAt: 1379376000,
      },
    }),
  ]);

  console.log('🎮 Games created:', games.length);

  // Créer l'utilisateur de test E2E (les mêmes données que dans auth.controller.e2e.ts)
  const testUser = await prisma.user.create({
    data: {
      discordId: 'test-discord-123456', // ⚠️ MÊME discordId que dans auth controller
      username: 'TestUser',
      globalName: 'Test User E2E',
      discriminator: '0001',
      avatar: 'test_avatar_hash',
      email: 'testuser@e2e.local',
      description: 'Utilisateur de test pour E2E',
      isStreamer: false,
      createdAt: Math.floor(Date.now() / 1000),
      updatedAt: Math.floor(Date.now() / 1000),
    },
  });

  // Créer des utilisateurs supplémentaires pour les tests
  const additionalUsers = await Promise.all([
    prisma.user.create({
      data: {
        discordId: 'user-2-discord-id',
        username: 'gamer123',
        globalName: 'Pro Gamer',
        discriminator: null,
        avatar: 'avatar-hash-2',
        email: 'gamer@test.com',
        description: 'Joueur expérimenté',
        isStreamer: true,
        createdAt: Math.floor(Date.now() / 1000),
        updatedAt: Math.floor(Date.now() / 1000),
      },
    }),
    prisma.user.create({
      data: {
        discordId: 'user-3-discord-id',
        username: 'casualplayer',
        globalName: 'Casual Player',
        discriminator: null,
        avatar: 'avatar-hash-3',
        email: 'casual@test.com',
        description: 'Joueur occasionnel',
        isStreamer: false,
        createdAt: Math.floor(Date.now() / 1000),
        updatedAt: Math.floor(Date.now() / 1000),
      },
    }),
  ]);

  // Ajouter des jeux à la bibliothèque du TestUser
  await Promise.all([
    prisma.userLibrary.create({
      data: {
        userId: testUser.id,
        gameId: games[0].id, // Cyberpunk 2077
        addedAt: Math.floor(Date.now() / 1000),
      },
    }),
    prisma.userLibrary.create({
      data: {
        userId: testUser.id,
        gameId: games[2].id, // Elden Ring
        addedAt: Math.floor(Date.now() / 1000),
      },
    }),
  ]);

  // Créer quelques annonces existantes pour les tests
  const sessionDate = Math.floor((Date.now() + 24 * 60 * 60 * 1000) / 1000); // Demain

  const announcements = await Promise.all([
    prisma.announcement.create({
      data: {
        title: 'Session Cyberpunk chill',
        description: 'Exploration de Night City en mode détente',
        nbWantedPlayers: 3,
        sessionDate,
        estimatedDuration: 2,
        status: 'OPEN',
        tags: ['CASUAL', 'STORY'],
        gameId: games[0].id, // Cyberpunk
        userId: additionalUsers[0].id,
        createdAt: Math.floor(Date.now() / 1000),
        updatedAt: Math.floor(Date.now() / 1000),
      },
    }),
    prisma.announcement.create({
      data: {
        title: 'Raid Elden Ring',
        description: "Besoin d'aide pour un boss difficile",
        nbWantedPlayers: 2,
        sessionDate: sessionDate + 3600, // 1h plus tard
        estimatedDuration: 1,
        status: 'OPEN',
        tags: ['HARDCORE', 'COOP'],
        gameId: games[2].id, // Elden Ring
        userId: additionalUsers[1].id,
        createdAt: Math.floor(Date.now() / 1000),
        updatedAt: Math.floor(Date.now() / 1000),
      },
    }),
  ]);

  // Ajouter un participant à la première annonce
  await prisma.announcementParticipant.create({
    data: {
      userId: testUser.id,
      announcementId: announcements[0].id,
      joinedAt: Math.floor(Date.now() / 1000),
    },
  });

  console.log('✅ Test database seeding completed successfully!');
  console.log('📊 Summary:');
  console.log(`   - Games: ${games.length}`);
  console.log(`   - Users: ${1 + additionalUsers.length}`);
  console.log(`   - Announcements: ${announcements.length}`);
  console.log(`   - Test User: ${testUser.discordId} | ${testUser.globalName} (${testUser.email})`);
}

main()
  .catch(e => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
