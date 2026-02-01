import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

/**
 * GET /api/reports/hni-total
 * Returns total contributed amount across ALL Savings Groups under HNI.
 * HNI has no ledger of its own; this is fully derived.
 */
export async function GET() {
  try {
    // There is only ONE HNI
    const hni = await prisma.hNI.findFirst();

    if (!hni) {
      return NextResponse.json(
        { error: "HNI not found" },
        { status: 404 }
      );
    }

    // Get all Savings Groups under HNI
    const savingsGroups = await prisma.savingsGroup.findMany({
      where: { hniId: hni.id },
      select: { id: true },
    });

    const savingsGroupIds = savingsGroups.map(g => g.id);

    if (savingsGroupIds.length === 0) {
      return NextResponse.json({
        hniId: hni.id,
        totalContributed: "0.00",
      });
    }

    // Aggregate ledger entries across all those groups
    const entries = await prisma.ledgerEntry.findMany({
      where: {
        savingsGroupId: { in: savingsGroupIds },
        entryType: "CREDIT",
      },
      select: { amount: true },
    });

    const total = entries.reduce(
      (sum, entry) => sum + Number(entry.amount),
      0
    );

    return NextResponse.json({
      hniId: hni.id,
      totalContributed: total.toFixed(2),
    });
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
