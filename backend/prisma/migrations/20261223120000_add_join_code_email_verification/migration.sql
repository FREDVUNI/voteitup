-- AlterTable: add joinCode nullable first so existing rows can be backfilled
ALTER TABLE "School" ADD COLUMN     "joinCode" TEXT;

-- Backfill: a random 7-char uppercase code per existing school (only 2 rows today)
UPDATE "School"
SET "joinCode" = upper(substr(md5(random()::text || id::text || clock_timestamp()::text), 1, 7))
WHERE "joinCode" IS NULL;

-- Now enforce NOT NULL + uniqueness
ALTER TABLE "School" ALTER COLUMN "joinCode" SET NOT NULL;
CREATE UNIQUE INDEX "School_joinCode_key" ON "School"("joinCode");

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "emailVerifiedAt" TIMESTAMP(3);

-- Backfill: every existing user was created directly by an admin (either via
-- school registration or the admin voter-creation form), so treat them as
-- already verified rather than retroactively locking them out.
UPDATE "User" SET "emailVerifiedAt" = "createdAt" WHERE "emailVerifiedAt" IS NULL;

-- CreateTable
CREATE TABLE "EmailVerificationToken" (
    "id" SERIAL NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "EmailVerificationToken_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "EmailVerificationToken_tokenHash_key" ON "EmailVerificationToken"("tokenHash");

-- AddForeignKey
ALTER TABLE "EmailVerificationToken" ADD CONSTRAINT "EmailVerificationToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
