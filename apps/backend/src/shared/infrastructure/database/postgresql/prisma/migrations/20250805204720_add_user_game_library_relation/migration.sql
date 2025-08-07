/*
  Warnings:

  - You are about to alter the column `weighted_score` on the `games` table. The data in that column could be lost. The data in that column will be cast from `Decimal` to `Decimal(65,30)`.

*/
-- DropIndex
DROP INDEX "idx_game_weighted_score";

-- AlterTable
ALTER TABLE "games" ALTER COLUMN "weighted_score" SET DATA TYPE DECIMAL(65,30);

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "createdAt" SET DEFAULT extract(epoch from now())::int,
ALTER COLUMN "updatedAt" SET DEFAULT extract(epoch from now())::int;

-- CreateTable
CREATE TABLE "user_game_library" (
    "userId" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "addedAt" INTEGER NOT NULL DEFAULT extract(epoch from now())::int,

    CONSTRAINT "user_game_library_pkey" PRIMARY KEY ("userId","gameId")
);

-- AddForeignKey
ALTER TABLE "user_game_library" ADD CONSTRAINT "user_game_library_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_game_library" ADD CONSTRAINT "user_game_library_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "games"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
