-- AlterTable
ALTER TABLE "public"."announcement_user_participants" ALTER COLUMN "joinedAt" SET DEFAULT extract(epoch from now())::int;

-- AlterTable
ALTER TABLE "public"."announcements" ADD COLUMN     "discordChannelId" TEXT,
ALTER COLUMN "createdAt" SET DEFAULT extract(epoch from now())::int,
ALTER COLUMN "updatedAt" SET DEFAULT extract(epoch from now())::int;

-- AlterTable
ALTER TABLE "public"."user_game_library" ALTER COLUMN "addedAt" SET DEFAULT extract(epoch from now())::int;

-- AlterTable
ALTER TABLE "public"."users" ALTER COLUMN "createdAt" SET DEFAULT extract(epoch from now())::int,
ALTER COLUMN "updatedAt" SET DEFAULT extract(epoch from now())::int;
