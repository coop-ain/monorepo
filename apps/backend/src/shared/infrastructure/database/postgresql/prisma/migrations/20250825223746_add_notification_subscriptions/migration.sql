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

-- CreateTable
CREATE TABLE "public"."notification_subscriptions" (
    "id" TEXT NOT NULL,
    "endpoint" TEXT NOT NULL,
    "p256dhKey" TEXT NOT NULL,
    "authKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "notification_subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "notification_subscriptions_userId_endpoint_key" ON "public"."notification_subscriptions"("userId", "endpoint");

-- AddForeignKey
ALTER TABLE "public"."notification_subscriptions" ADD CONSTRAINT "notification_subscriptions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
