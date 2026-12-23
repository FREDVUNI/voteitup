-- AlterTable
ALTER TABLE "DirectMessage" ADD COLUMN     "attachmentUrl" TEXT,
ALTER COLUMN "body" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Message" ADD COLUMN     "attachmentUrl" TEXT,
ALTER COLUMN "body" DROP NOT NULL;
