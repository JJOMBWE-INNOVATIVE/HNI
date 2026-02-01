import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { requestId, approvedBy } = body;

    if (!requestId || !approvedBy) {
      return NextResponse.json(
        { error: "requestId and approvedBy are required" },
        { status: 400 }
      );
    }

    const request = await prisma.withdrawalRequest.findUnique({
      where: { id: requestId }
    });

    if (!request) {
      return NextResponse.json(
        { error: "Withdrawal request not found" },
        { status: 404 }
      );
    }

    if (request.status !== "REQUESTED") {
      return NextResponse.json(
        { error: `Cannot approve request with status ${request.status}` },
        { status: 400 }
      );
    }

    await prisma.withdrawalRequest.update({
      where: { id: requestId },
      data: {
        status: "APPROVED",
        approvedBy,
        approvedAt: new Date()
      }
    });

    return NextResponse.json({
      status: "success",
      message: "Withdrawal approved"
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to approve withdrawal" },
      { status: 500 }
    );
  }
}
