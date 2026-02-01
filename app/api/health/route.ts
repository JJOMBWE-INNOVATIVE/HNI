import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function GET() {
  try {
    const count = await prisma.ledgerEntry.count();

    return NextResponse.json({
      status: "ok",
      ledgerEntries: count,
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        error: String(error),
      },
      { status: 500 }
    );
  }
}
