// app/api/withdrawals/pay/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { requestId, paidBy } = body;

    if (!requestId || !paidBy) {
      return NextResponse.json(
        { error: "requestId and paidBy are required" },
        { status: 400 }
      );
    }

    const request = await prisma.withdrawalRequest.findUnique({
      where: { id: requestId },
      include: { member: true },
    });

    if (!request) {
      return NextResponse.json(
        { error: "Withdrawal request not found" },
        { status: 404 }
      );
    }

    if (request.status !== "APPROVED") {
      return NextResponse.json(
        { error: `Cannot pay withdrawal with status ${request.status}` },
        { status: 400 }
      );
    }

    // 🔴 CREATE LEDGER DEBIT (money leaving HNI)
    const ledgerEntry = await prisma.ledgerEntry.create({
      data: {
        entryType: "DEBIT",
        amount: request.amount,
        description: "Member withdrawal payout",
        source: "withdrawal",
        reference: request.id,
        memberId: request.memberId,
        recordedBy: paidBy,
      },
    });

    await prisma.withdrawalRequest.update({
      where: { id: requestId },
      data: {
        status: "PAID",
        paidAt: new Date(),
        paidBy,
      },
    });

    return NextResponse.json({
      status: "success",
      message: "Withdrawal paid",
      ledgerEntryId: ledgerEntry.id,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to pay withdrawal" },
      { status: 500 }
    );
  }
}
