import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

/**
 * GET /api/reports/savings-group-total?savingsGroupId=...
 * Returns total contributed amount for a savings group.
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const savingsGroupId = searchParams.get("savingsGroupId");

    if (!savingsGroupId) {
      return NextResponse.json(
        { error: "savingsGroupId is required" },
        { status: 400 }
      );
    }

    const entries = await prisma.ledgerEntry.findMany({
      where: {
        savingsGroupId,
        entryType: "CREDIT",
      },
      select: {
        amount: true,
      },
    });

    const total = entries.reduce(
      (sum, entry) => sum + Number(entry.amount),
      0
    );

    return NextResponse.json({
      savingsGroupId,
      totalContributed: total.toFixed(2),
    });
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
