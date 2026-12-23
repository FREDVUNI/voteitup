-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('ACTIVE', 'TRIALING', 'COMPLIMENTARY', 'CANCELED');

-- AlterTable: Plan gains structured limits/toggles
ALTER TABLE "Plan" ADD COLUMN     "blogEnabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "isDefault" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "maxActiveCampaigns" INTEGER,
ADD COLUMN     "maxVoters" INTEGER,
ADD COLUMN     "messagingEnabled" BOOLEAN NOT NULL DEFAULT true;

-- Mark the existing free-tier plan as the default fallback, with example
-- limits that match its own marketing copy ("small campaign").
UPDATE "Plan" SET "isDefault" = true, "maxVoters" = 50, "maxActiveCampaigns" = 1
WHERE "slug" = 'free';

-- Safety net: if no plan is named "free" (e.g. a customized seed), fall back
-- to the lowest-priced plan so there is always exactly one default.
UPDATE "Plan" SET "isDefault" = true
WHERE "isDefault" IS NOT TRUE
  AND "id" = (SELECT "id" FROM "Plan" ORDER BY "priceCents" ASC, "sortOrder" ASC LIMIT 1)
  AND NOT EXISTS (SELECT 1 FROM "Plan" WHERE "isDefault" = true);

-- AlterTable: School gains planId (nullable first, to backfill) + subscriptionStatus
ALTER TABLE "School" ADD COLUMN     "planId" INTEGER,
ADD COLUMN     "subscriptionStatus" "SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE';

-- Backfill every existing school onto the default plan.
UPDATE "School" SET "planId" = (SELECT "id" FROM "Plan" WHERE "isDefault" = true LIMIT 1)
WHERE "planId" IS NULL;

-- Now enforce NOT NULL + the foreign key.
ALTER TABLE "School" ALTER COLUMN "planId" SET NOT NULL;
ALTER TABLE "School" ADD CONSTRAINT "School_planId_fkey" FOREIGN KEY ("planId") REFERENCES "Plan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
