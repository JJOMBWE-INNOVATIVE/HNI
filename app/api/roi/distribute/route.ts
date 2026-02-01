import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { Decimal } from "@prisma/client/runtime/library";

export async function POST(req: Request) {
  try {
    const { roiRate, period, recordedBy = "HNI_ROI_SYSTEM" } =
      await req.json();

    const groups = await prisma.savingsGroup.findMany({
      where: { isActive: true },
      include: {
        members: {
          where: { isActive: true },
        },
      },
    });

    for (const group of groups) {
      let groupTotal = new Decimal(0);
      const balances: Record<string, Decimal> = {};

      for (const member of group.members) {
        const credits = await prisma.ledgerEntry.aggregate({
          where: { memberId: member.id, entryType: "CREDIT" },
          _sum: { amount: true },
        });

        const debits = await prisma.ledgerEntry.aggregate({
          where: { memberId: member.id, entryType: "DEBIT" },
          _sum: { amount: true },
        });

        const balance =
          (credits._sum.amount ?? new Decimal(0)).minus(
            debits._sum.amount ?? new Decimal(0)
          );

        if (balance.gt(0)) {
          balances[member.id] = balance;
          groupTotal = groupTotal.plus(balance);
        }
      }

      if (groupTotal.lte(0)) continue;

      const groupROI = groupTotal.mul(roiRate).div(100);

      for (const [memberId, balance] of Object.entries(balances)) {
        const roiAmount = balance
          .div(groupTotal)
          .mul(groupROI);

        await prisma.ledgerEntry.create({
          data: {
            amount: roiAmount,
            entryType: "CREDIT",
            description: `ROI (${period}) – ${group.name}`,
            source: "ROI",
            reference: `ROI-${period}-${Date.now()}`,
            memberId,
            savingsGroupId: group.id,
            recordedBy,
          },
        });
      }
    }

    return NextResponse.json({
      status: "success",
      message: "ROI distributed per member",
    });
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
