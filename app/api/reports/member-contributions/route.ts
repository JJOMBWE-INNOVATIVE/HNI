import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

/**
 * GET /api/reports/member-contributions?savingsGroupId=...
 * Returns total contributions per member for a savings group.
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

    // Fetch members in the group
    const members = await prisma.member.findMany({
      where: { savingsGroupId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        ledgerEntries: {
          where: {
            entryType: "CREDIT",
          },
          select: {
            amount: true,
          },
        },
      },
    });

    // Derive totals (no storage)
    const result = members.map((member) => {
      const total = member.ledgerEntries.reduce(
        (sum, entry) => sum + Number(entry.amount),
        0
      );

      return {
        memberId: member.id,
        memberName: `${member.firstName} ${member.lastName}`,
        totalContributed: total.toFixed(2),
      };
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
