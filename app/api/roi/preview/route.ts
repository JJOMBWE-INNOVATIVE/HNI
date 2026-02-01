import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { Decimal } from "@prisma/client/runtime/library";

export async function POST(req: Request) {
  try {
    const { roiRate, period } = await req.json();

    if (!roiRate || roiRate <= 0) {
      return NextResponse.json(
        { error: "roiRate must be greater than 0" },
        { status: 400 }
      );
    }

    const groups = await prisma.savingsGroup.findMany({
      where: { isActive: true },
      include: {
        members: {
          where: { isActive: true },
        },
      },
    });

    const preview = [];

    for (const group of groups) {
      let groupTotal = new Decimal(0);

      const memberBalances: Record<string, Decimal> = {};

      for (const member of group.members) {
        const credits = await prisma.ledgerEntry.aggregate({
          where: {
            memberId: member.id,
            entryType: "CREDIT",
          },
          _sum: { amount: true },
        });

        const debits = await prisma.ledgerEntry.aggregate({
          where: {
            memberId: member.id,
            entryType: "DEBIT",
          },
          _sum: { amount: true },
        });

        const balance =
          (credits._sum.amount ?? new Decimal(0)).minus(
            debits._sum.amount ?? new Decimal(0)
          );

        if (balance.gt(0)) {
          memberBalances[member.id] = balance;
          groupTotal = groupTotal.plus(balance);
        }
      }

      const groupROI = groupTotal.mul(roiRate).div(100);

      const membersPreview = Object.entries(memberBalances).map(
        ([memberId, balance]) => ({
          memberId,
          balance: balance.toFixed(2),
          roiAmount: balance.div(groupTotal).mul(groupROI).toFixed(2),
        })
      );

      preview.push({
        groupId: group.id,
        groupName: group.name,
        period,
        roiRate,
        groupTotal: groupTotal.toFixed(2),
        groupROI: groupROI.toFixed(2),
        members: membersPreview,
      });
    }

    return NextResponse.json(preview);
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
