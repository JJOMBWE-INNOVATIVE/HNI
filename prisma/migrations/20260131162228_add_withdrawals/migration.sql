/*
  Warnings:

  - Added the required column `savingsGroupId` to the `WithdrawalRequest` table without a default value. This is not possible if the table is not empty.

*/
-- 1️⃣ Add column TEMPORARILY nullable
ALTER TABLE "WithdrawalRequest"
ADD COLUMN "savingsGroupId" TEXT;

-- 2️⃣ Backfill existing rows using member → savingsGroup
UPDATE "WithdrawalRequest" wr
SET "savingsGroupId" = m."savingsGroupId"
FROM "Member" m
WHERE wr."memberId" = m."id";

-- 3️⃣ Enforce NOT NULL now that data exists
ALTER TABLE "WithdrawalRequest"
ALTER COLUMN "savingsGroupId" SET NOT NULL;

-- 4️⃣ Add foreign key
ALTER TABLE "WithdrawalRequest"
ADD CONSTRAINT "WithdrawalRequest_savingsGroupId_fkey"
FOREIGN KEY ("savingsGroupId")
REFERENCES "SavingsGroup"("id")
ON DELETE RESTRICT
ON UPDATE CASCADE;
