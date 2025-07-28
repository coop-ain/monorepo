-- CreateEnum
CREATE TYPE "platform_types" AS ENUM ('PC', 'MAC', 'PLAYSTATION_4', 'XBOX_ONE', 'NINTENDO_SWITCH', 'PLAYSTATION_5', 'XBOX_SERIES', 'NINTENDO_SWITCH_2');

-- CreateEnum
CREATE TYPE "AnnouncementStatus" AS ENUM ('OPEN', 'FULL', 'CLOSED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "AnnouncementTag" AS ENUM ('PVP', 'PVE', 'RP', 'RANKED', 'SPEEDRUN', 'CASUAL', 'COMPETITIVE', 'BEGINNERS', 'EXPERIENCED', 'TRY_HARD', 'COACHING_WELCOME', 'COMPLETIONIST', 'MIC_REQUIRED', 'STREAMER_MODE', 'CHILL');

-- CreateEnum
CREATE TYPE "ParticipantStatus" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED', 'KICKED');

-- CreateTable
CREATE TABLE "games" (
    "id" TEXT NOT NULL,
    "igdbId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "storyline" TEXT,
    "summary" TEXT,
    "genres" TEXT[],
    "platforms" TEXT[],
    "firstReleaseDate" INTEGER,
    "hypes" INTEGER,
    "totalRating" DOUBLE PRECISION,
    "totalRatingCount" INTEGER,
    "coverUrl" TEXT,
    "alternativeNames" TEXT[],
    "artworkUrls" TEXT[],
    "createdAt" INTEGER NOT NULL,
    "updatedAt" INTEGER NOT NULL,

    CONSTRAINT "games_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "discordId" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "globalName" TEXT,
    "discriminator" TEXT,
    "avatar" TEXT,
    "email" TEXT,
    "createdAt" INTEGER NOT NULL,
    "updatedAt" INTEGER NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "games_igdbId_key" ON "games"("igdbId");

-- CreateIndex
CREATE UNIQUE INDEX "games_slug_key" ON "games"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "users_discordId_key" ON "users"("discordId");

-- CreateIndex
CREATE INDEX "users_discordId_idx" ON "users"("discordId");
