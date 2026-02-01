import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { Decimal } from "@prisma/client/runtime/library";

/**
 * GET /api/hni-summary
 *
 * System-level HNI aggregation
 * - Auto-resolves system HNI ("HNI Finance")
 * - ONLY active Savings Groups included
 * - Ledger remains immutable
 */
export async function GET() {
  try {
    // 🔐 Resolve system HNI
    const hni = await prisma.hNI.findFirst({
      where: { name: "HNI Finance" },
    });

    if (!hni) {
      return NextResponse.json(
        { error: "HNI not initialized. Run prisma seed." },
        { status: 500 }
      );
    }

    // ✅ ONLY ACTIVE savings groups under this HNI
    const savingsGroups = await prisma.savingsGroup.findMany({
      where: {
        hniId: hni.id,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
      },
      orderBy: { createdAt: "asc" },
    });

    let overallCredits = new Decimal(0);
    let overallDebits = new Decimal(0);
    let overallMembers = 0;

    const groupSummaries = await Promise.all(
      savingsGroups.map(async (group) => {
        const creditsAgg = await prisma.ledgerEntry.aggregate({
          where: {
            savingsGroupId: group.id,
            entryType: "CREDIT",
          },
          _sum: { amount: true },
        });

        const debitsAgg = await prisma.ledgerEntry.aggregate({
          where: {
            savingsGroupId: group.id,
            entryType: "DEBIT",
          },
          _sum: { amount: true },
        });

        const totalCredits = creditsAgg._sum.amount ?? new Decimal(0);
        const totalDebits = debitsAgg._sum.amount ?? new Decimal(0);
        const netBalance = totalCredits.minus(totalDebits);

        const activeMembers = await prisma.member.count({
          where: {
            savingsGroupId: group.id,
            isActive: true,
          },
        });

        overallCredits = overallCredits.plus(totalCredits);
        overallDebits = overallDebits.plus(totalDebits);
        overallMembers += activeMembers;

        return {
          id: group.id,
          name: group.name,
          activeMembers,
          totalCredits: totalCredits.toFixed(2),
          totalDebits: totalDebits.toFixed(2),
          netBalance: netBalance.toFixed(2),
        };
      })
    );

    return NextResponse.json({
      summary: {
        totalGroups: savingsGroups.length,
        activeGroups: savingsGroups.length,
        totalMembers: overallMembers,
        totalCredits: overallCredits.toFixed(2),
        totalDebits: overallDebits.toFixed(2),
        netBalance: overallCredits.minus(overallDebits).toFixed(2),
      },
      groups: groupSummaries,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to load HNI summary" },
      { status: 500 }
    );
  }
}
