-- AlterTable
ALTER TABLE "School" ADD COLUMN     "expiresAt" TIMESTAMP(3),
ADD COLUMN     "trialExpiredNotifiedAt" TIMESTAMP(3),
ADD COLUMN     "trialReminderSentAt" TIMESTAMP(3);
