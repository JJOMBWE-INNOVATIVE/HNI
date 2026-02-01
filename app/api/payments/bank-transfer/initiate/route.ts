import { NextResponse } from "next/server";
import { sandboxPay } from "@/app/lib/payments/providers/sandbox";
import { ingestPayment } from "@/app/lib/payments/ingestPayment";

/**
 * POST /api/payments/bank-transfer/initiate
 *
 * Sandbox:
 * - MEMBER → SAVINGS GROUP
 * - GROUP → HNI
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { flow, memberId, savingsGroupId, amount } = body;

    if (!flow || !savingsGroupId || !amount) {
      return NextResponse.json(
        { error: "flow, savingsGroupId and amount are required" },
        { status: 400 }
      );
    }

    if (flow === "MEMBER_TO_GROUP" && !memberId) {
      return NextResponse.json(
        { error: "memberId is required for MEMBER_TO_GROUP" },
        { status: 400 }
      );
    }

    // Simulate provider payment
    const result = await sandboxPay({
      amount,
      memberId: memberId ?? null,
      savingsGroupId,
      flow,
      method: "BANK_TRANSFER",
    });

    // Record ledger CREDIT
    const entry = await ingestPayment({
      amount,
      source: result.provider,
      reference: result.reference,
      description:
        flow === "GROUP_TO_HNI"
          ? "Sandbox bank transfer to HNI"
          : "Sandbox bank transfer contribution",
      savingsGroupId,
      memberId: memberId ?? null,
      recordedBy: "sandbox",
    });

    return NextResponse.json({
      status: "success",
      message: "Sandbox bank transfer recorded",
      ledgerEntryId: entry.id,
    });
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
