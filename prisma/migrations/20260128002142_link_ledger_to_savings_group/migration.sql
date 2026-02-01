-- AddForeignKey
ALTER TABLE "LedgerEntry" ADD CONSTRAINT "LedgerEntry_savingsGroupId_fkey" FOREIGN KEY ("savingsGroupId") REFERENCES "SavingsGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE;
