-- DropForeignKey
ALTER TABLE "public"."announcement_user_participants" DROP CONSTRAINT "announcement_user_participants_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."announcements" DROP CONSTRAINT "announcements_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."user_game_library" DROP CONSTRAINT "user_game_library_userId_fkey";

-- AlterTable
ALTER TABLE "public"."announcement_user_participants" ALTER COLUMN "joinedAt" SET DEFAULT extract(epoch from now())::int;

-- AlterTable
ALTER TABLE "public"."announcements" ALTER COLUMN "createdAt" SET DEFAULT extract(epoch from now())::int,
ALTER COLUMN "updatedAt" SET DEFAULT extract(epoch from now())::int;

-- AlterTable
ALTER TABLE "public"."user_game_library" ALTER COLUMN "addedAt" SET DEFAULT extract(epoch from now())::int;

-- AlterTable
ALTER TABLE "public"."users" ALTER COLUMN "createdAt" SET DEFAULT extract(epoch from now())::int,
ALTER COLUMN "updatedAt" SET DEFAULT extract(epoch from now())::int;

-- AddForeignKey
ALTER TABLE "public"."user_game_library" ADD CONSTRAINT "user_game_library_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."announcements" ADD CONSTRAINT "announcements_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."announcement_user_participants" ADD CONSTRAINT "announcement_user_participants_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
