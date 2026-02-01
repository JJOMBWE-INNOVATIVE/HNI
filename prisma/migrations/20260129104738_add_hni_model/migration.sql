-- AlterTable
ALTER TABLE "SavingsGroup" ADD COLUMN     "hniId" TEXT;

-- CreateTable
CREATE TABLE "HNI" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HNI_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "SavingsGroup" ADD CONSTRAINT "SavingsGroup_hniId_fkey" FOREIGN KEY ("hniId") REFERENCES "HNI"("id") ON DELETE SET NULL ON UPDATE CASCADE;
