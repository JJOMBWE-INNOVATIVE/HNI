import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

/**
 * POST /api/hni
 * Creates the single HNI record.
 * This should be done ONCE.
 */
export async function POST() {
  try {
    // Optional safety: prevent creating more than one HNI
    const existing = await prisma.hNI.findFirst();
    if (existing) {
      return NextResponse.json(existing);
    }

    const hni = await prisma.hNI.create({
      data: {
        name: "HNI Finance",
        description: "Top-level aggregation entity for all Savings Groups",
      },
    });

    return NextResponse.json(hni, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}

/**
 * GET /api/hni
 * Returns the single HNI record.
 */
export async function GET() {
  try {
    const hni = await prisma.hNI.findFirst();
    return NextResponse.json(hni);
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
