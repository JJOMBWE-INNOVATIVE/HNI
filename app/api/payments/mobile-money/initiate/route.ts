import { NextResponse } from "next/server";
import { sandboxPay } from "@/app/lib/payments/providers/sandbox";
import { ingestPayment } from "@/app/lib/payments/ingestPayment";

/**
 * POST /api/payments/mobile-money/initiate
 *
 * Sandbox: MEMBER → SAVINGS GROUP
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { memberId, savingsGroupId, amount, phoneNumber } = body;

    if (!memberId || !savingsGroupId || !amount || !phoneNumber) {
      return NextResponse.json(
        { error: "memberId, savingsGroupId, amount and phoneNumber are required" },
        { status: 400 }
      );
    }

    // Simulate provider payment
    const result = await sandboxPay({
      amount,
      memberId,
      savingsGroupId,
      flow: "MEMBER_TO_GROUP",
      method: "MOBILE_MONEY",
    });

    // Record in ledger (CREDIT)
    const entry = await ingestPayment({
      amount,
      source: result.provider,
      reference: result.reference,
      description: "Sandbox mobile money contribution",
      savingsGroupId,
      memberId,
      recordedBy: "sandbox",
    });

    return NextResponse.json({
      status: "success",
      message: "Sandbox mobile money payment successful",
      ledgerEntryId: entry.id,
    });
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
