/*
  Warnings:

  - A unique constraint covering the columns `[source,reference]` on the table `LedgerEntry` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "LedgerEntry_source_reference_key" ON "LedgerEntry"("source", "reference");
