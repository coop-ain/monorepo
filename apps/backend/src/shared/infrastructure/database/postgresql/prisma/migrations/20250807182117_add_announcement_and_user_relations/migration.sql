-- AlterTable
ALTER TABLE "user_game_library" ALTER COLUMN "addedAt" SET DEFAULT extract(epoch from now())::int;

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "createdAt" SET DEFAULT extract(epoch from now())::int,
ALTER COLUMN "updatedAt" SET DEFAULT extract(epoch from now())::int;

-- DropEnum
DROP TYPE "AnnouncementStatus";

-- DropEnum
DROP TYPE "AnnouncementTag";

-- CreateTable
CREATE TABLE "announcements" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "nbWantedPlayers" INTEGER NOT NULL,
    "sessionDate" INTEGER NOT NULL,
    "estimatedDuration" INTEGER,
    "status" TEXT NOT NULL,
    "tags" TEXT[],
    "createdAt" INTEGER NOT NULL DEFAULT extract(epoch from now())::int,
    "updatedAt" INTEGER NOT NULL DEFAULT extract(epoch from now())::int,
    "gameId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "announcements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "announcement_user_participants" (
    "userId" TEXT NOT NULL,
    "announcementId" TEXT NOT NULL,
    "joinedAt" INTEGER NOT NULL DEFAULT extract(epoch from now())::int,

    CONSTRAINT "announcement_user_participants_pkey" PRIMARY KEY ("userId","announcementId")
);

-- AddForeignKey
ALTER TABLE "announcements" ADD CONSTRAINT "announcements_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "games"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "announcements" ADD CONSTRAINT "announcements_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "announcement_user_participants" ADD CONSTRAINT "announcement_user_participants_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "announcement_user_participants" ADD CONSTRAINT "announcement_user_participants_announcementId_fkey" FOREIGN KEY ("announcementId") REFERENCES "announcements"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
