import { prisma } from "@/app/lib/prisma";

interface IngestPaymentInput {
  amount: number | string;
  source: string;
  reference: string;
  description: string;
  savingsGroupId: string;
  memberId?: string | null;
  recordedBy: string;
}

/**
 * Normalized payment ingestion into the ledger.
 * This is the SINGLE gateway for money entering the system.
 */
export async function ingestPayment(input: IngestPaymentInput) {
  const {
    amount,
    source,
    reference,
    description,
    savingsGroupId,
    memberId,
    recordedBy,
  } = input;

  return prisma.ledgerEntry.create({
    data: {
      amount: amount.toString(),
      entryType: "CREDIT",
      source,
      reference,
      description,
      savingsGroupId,
      memberId: memberId ?? null,
      recordedBy,
    },
  });
}
