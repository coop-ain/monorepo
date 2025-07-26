-- AlterTable
ALTER TABLE "users" ADD COLUMN     "description" TEXT DEFAULT '',
ADD COLUMN     "isStreamer" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "createdAt" SET DEFAULT extract(epoch from now())::int,
ALTER COLUMN "updatedAt" SET DEFAULT extract(epoch from now())::int;
