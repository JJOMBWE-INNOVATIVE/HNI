import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const memberId = searchParams.get("memberId");

    if (!memberId) {
      return NextResponse.json(
        { error: "memberId is required" },
        { status: 400 }
      );
    }

    const requests = await prisma.withdrawalRequest.findMany({
      where: { memberId },
      orderBy: { requestedAt: "desc" },
      select: {
        id: true,
        amount: true,
        status: true,
        requestedAt: true,
      },
    });

    return NextResponse.json(requests);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to load withdrawals" },
      { status: 500 }
    );
  }
}
