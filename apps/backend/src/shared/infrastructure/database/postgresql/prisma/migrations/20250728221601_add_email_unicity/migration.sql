ALTER TABLE "users" ALTER COLUMN "createdAt" SET DEFAULT extract(epoch from now())::int,
ALTER COLUMN "updatedAt" SET DEFAULT extract(epoch from now())::int;

CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
