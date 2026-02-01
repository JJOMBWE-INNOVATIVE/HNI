-- AlterTable
ALTER TABLE "Member" ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "SavingsGroup" ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true;
