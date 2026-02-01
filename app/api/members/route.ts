import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

/**
 * POST /api/members
 * Create a new member (used later in Member Management UI)
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { firstName, lastName, memberNumber, savingsGroupId } = body;

    if (!firstName || !lastName || !memberNumber || !savingsGroupId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const savingsGroup = await prisma.savingsGroup.findUnique({
      where: { id: savingsGroupId },
    });

    if (!savingsGroup) {
      return NextResponse.json(
        { error: "Savings group not found" },
        { status: 404 }
      );
    }

    const member = await prisma.member.create({
      data: {
        firstName,
        lastName,
        memberNumber,
        savingsGroupId,
      },
    });

    return NextResponse.json(member, { status: 201 });
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "Member number already exists in this savings group" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create member" },
      { status: 500 }
    );
  }
}

// **
//  * GET /api/members
//  * ?savingsGroupId=xxx
//  *
//  * Returns ONLY ACTIVE members
//  */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const savingsGroupId = searchParams.get("savingsGroupId");

    if (!savingsGroupId) {
      return NextResponse.json(
        { error: "savingsGroupId is required" },
        { status: 400 }
      );
    }

    const members = await prisma.member.findMany({
      where: {
        savingsGroupId,
        isActive: true, // 🔑 THIS IS THE FIX
      },
      orderBy: {
        memberNumber: "asc",
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        memberNumber: true,
      },
    });

    return NextResponse.json(members);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to load members" },
      { status: 500 }
    );
  }
}
