import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import crypto from "crypto";

/**
 * POST /api/payments/initiate
 * Member-initiated mobile money payment
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      provider,
      savingsGroupId,
      memberId,
      amount,
      phoneNumber,
    } = body;

    // -------------------------------
    // Basic validation
    // -------------------------------
    if (
      provider !== "flutterwave" ||
      !savingsGroupId ||
      !memberId ||
      !amount ||
      !phoneNumber
    ) {
      return NextResponse.json(
        { error: "Invalid payment request" },
        { status: 400 }
      );
    }

    if (Number(amount) <= 0) {
      return NextResponse.json(
        { error: "Amount must be positive" },
        { status: 400 }
      );
    }

    // -------------------------------
    // Ensure savings group is active
    // -------------------------------
    const group = await prisma.savingsGroup.findUnique({
      where: { id: savingsGroupId },
    });

    if (!group || !group.isActive) {
      return NextResponse.json(
        { error: "Savings Group is inactive or not found" },
        { status: 400 }
      );
    }

    // -------------------------------
    // Ensure member is active
    // -------------------------------
    const member = await prisma.member.findUnique({
      where: { id: memberId },
    });

    if (!member || !member.isActive) {
      return NextResponse.json(
        { error: "Member is inactive or not found" },
        { status: 400 }
      );
    }

    // -------------------------------
    // Create transaction reference
    // -------------------------------
    const txRef = `HNI-${crypto.randomUUID()}`;

    // -------------------------------
    // Flutterwave payload
    // -------------------------------
    const payload = {
      tx_ref: txRef,
      amount: Number(amount),
      currency: "UGX",
      payment_options: "mobilemoneyuganda",
      customer: {
        phone_number: phoneNumber,
      },
      meta: {
        savingsGroupId,
        memberId,
      },
      customizations: {
        title: "HNI Savings Contribution",
        description: `Contribution by ${member.firstName} ${member.lastName}`,
      },
    };

    // -------------------------------
    // Call Flutterwave
    // -------------------------------
    const res = await fetch(
      "https://api.flutterwave.com/v3/charges?type=mobile_money_uganda",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { error: "Flutterwave initiation failed", details: data },
        { status: 500 }
      );
    }

    return NextResponse.json({
      status: "initiated",
      provider: "flutterwave",
      tx_ref: txRef,
      message: "Approve the payment on your phone",
      checkout: data,
    });
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
