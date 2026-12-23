-- AlterTable
ALTER TABLE "Campaign" ADD COLUMN "slug" TEXT;

-- Backfill existing rows from title (id-suffixed, so uniqueness is guaranteed
-- without needing to detect collisions across the small existing row set)
UPDATE "Campaign"
SET "slug" = COALESCE(
  NULLIF(
    regexp_replace(regexp_replace(lower(trim(title)), '[^a-z0-9]+', '-', 'g'), '(^-|-$)', '', 'g'),
    ''
  ),
  'campaign'
) || '-' || id::text;

ALTER TABLE "Campaign" ALTER COLUMN "slug" SET NOT NULL;

-- AlterTable
ALTER TABLE "Comment" ADD COLUMN     "attachmentUrl" TEXT,
ALTER COLUMN "content" DROP NOT NULL;

-- CreateTable
CREATE TABLE "CommentReaction" (
    "id" SERIAL NOT NULL,
    "emoji" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "commentId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "CommentReaction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CommentReaction_commentId_userId_emoji_key" ON "CommentReaction"("commentId", "userId", "emoji");

-- CreateIndex
CREATE UNIQUE INDEX "Campaign_schoolId_slug_key" ON "Campaign"("schoolId", "slug");

-- AddForeignKey
ALTER TABLE "CommentReaction" ADD CONSTRAINT "CommentReaction_commentId_fkey" FOREIGN KEY ("commentId") REFERENCES "Comment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommentReaction" ADD CONSTRAINT "CommentReaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
