import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { WithdrawalStatus } from "@prisma/client";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const statusParam = searchParams.get("status");

    const statusFilter: WithdrawalStatus[] | undefined =
      statusParam
        ? [statusParam as WithdrawalStatus]
        : undefined;

    const withdrawals = await prisma.withdrawalRequest.findMany({
      where: {
        ...(statusFilter && { status: { in: statusFilter } }),
        member: {
          isActive: true, // 🚫 hide deactivated members everywhere
        },
      },
      include: {
        member: {
          select: {
            firstName: true,
            lastName: true,
            memberNumber: true,
          },
        },
        savingsGroup: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        requestedAt: "desc",
      },
    });

    return NextResponse.json(withdrawals);
  } catch (error) {
    console.error("ADMIN WITHDRAWALS ERROR:", error);
    return NextResponse.json(
      { error: "Failed to load withdrawals" },
      { status: 500 }
    );
  }
}
