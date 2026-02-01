import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

/**
 * POST /api/hni/savings-groups
 * Assigns an existing Savings Group to the single HNI.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { hniId, savingsGroupId } = body;

    if (!hniId || !savingsGroupId) {
      return NextResponse.json(
        { error: "hniId and savingsGroupId are required" },
        { status: 400 }
      );
    }

    // Ensure HNI exists
    const hni = await prisma.hNI.findUnique({
      where: { id: hniId },
    });

    if (!hni) {
      return NextResponse.json(
        { error: "HNI not found" },
        { status: 404 }
      );
    }

    // Ensure Savings Group exists
    const savingsGroup = await prisma.savingsGroup.findUnique({
      where: { id: savingsGroupId },
    });

    if (!savingsGroup) {
      return NextResponse.json(
        { error: "Savings Group not found" },
        { status: 404 }
      );
    }

    // Assign Savings Group to HNI
    const updatedGroup = await prisma.savingsGroup.update({
      where: { id: savingsGroupId },
      data: {
        hniId,
      },
    });

    return NextResponse.json(updatedGroup);
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}

/**
 * GET /api/hni/savings-groups?hniId=...
 * Returns all Savings Groups under the given HNI.
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const hniId = searchParams.get("hniId");

    if (!hniId) {
      return NextResponse.json(
        { error: "hniId is required" },
        { status: 400 }
      );
    }

    const savingsGroups = await prisma.savingsGroup.findMany({
      where: { hniId },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(savingsGroups);
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
