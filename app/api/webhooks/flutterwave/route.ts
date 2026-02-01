import { NextResponse } from "next/server";
import crypto from "crypto";
import { ingestPayment } from "@/app/lib/payments/ingestPayment";
import { Prisma } from "@prisma/client";

/**
 * POST /api/webhooks/flutterwave
 * Secure, provider-adapter webhook handler
 *
 * - Signature enforced in production
 * - Signature bypassed in development
 */
export async function POST(req: Request) {
  try {
    const secret = process.env.FLUTTERWAVE_SECRET_HASH;

    if (!secret) {
      return NextResponse.json(
        { error: "Webhook secret not configured" },
        { status: 500 }
      );
    }

    const isDev = process.env.NODE_ENV !== "production";

    // 🔒 Read raw body (required for signature verification)
    const rawBody = await req.text();

    // 🔒 Signature verification (production only)
    if (!isDev) {
      const signature = req.headers.get("x-flutterwave-signature");

      if (!signature) {
        return NextResponse.json(
          { error: "Missing Flutterwave signature" },
          { status: 401 }
        );
      }

      const expectedSignature = crypto
        .createHmac("sha256", secret)
        .update(rawBody)
        .digest("hex");

      if (signature !== expectedSignature) {
        return NextResponse.json(
          { error: "Invalid webhook signature" },
          { status: 401 }
        );
      }
    }

    // ✅ Parse verified (or dev-trusted) payload
    const body = JSON.parse(rawBody);

    const event = body?.event;
    const data = body?.data;

    // Ignore non-successful charge events
    if (event !== "charge.completed" || data?.status !== "successful") {
      return NextResponse.json({ message: "Event ignored" });
    }

    const {
      amount,
      tx_ref: reference,
      meta,
    } = data;

    const savingsGroupId = meta?.savingsGroupId;
    const memberId = meta?.memberId ?? null;

    if (!amount || !reference || !savingsGroupId) {
      return NextResponse.json(
        { error: "Invalid webhook payload" },
        { status: 400 }
      );
    }

    // 💰 Provider-agnostic ingestion
    const entry = await ingestPayment({
      amount,
      source: "flutterwave",
      reference,
      description: "Flutterwave payment",
      savingsGroupId,
      memberId,
      recordedBy: "flutterwave",
    });

    return NextResponse.json({
      status: "recorded",
      entryId: entry.id,
    });
  } catch (error: any) {
    // 🔁 Idempotent retry safety
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json({ message: "Payment already recorded" });
    }

    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
