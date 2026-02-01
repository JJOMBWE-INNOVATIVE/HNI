import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

/**
 * GET /api/savings-groups
 *
 * ?includeCounts=true
 *  - Used by Add Member UI (needs member count)
 *
 * default
 *  - Used by Record Contribution UI (id + name only)
 *
 * IMPORTANT RULE:
 *  - ONLY ACTIVE savings groups are returned
 *  - Inactive groups are hidden from all operational UIs
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const includeCounts = searchParams.get("includeCounts") === "true";

    if (includeCounts) {
      const groups = await prisma.savingsGroup.findMany({
        where: {
          isActive: true, // ✅ hide inactive groups
        },
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { members: true },
          },
        },
      });

      return NextResponse.json(groups);
    }

    // Default lightweight response (Record Contribution UI)
    const groups = await prisma.savingsGroup.findMany({
      where: {
        isActive: true, // ✅ hide inactive groups
      },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
      },
    });

    return NextResponse.json(groups);
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}

/**
 * POST /api/savings-groups
 * Creates a new Savings Group and auto-attaches it to SYSTEM HNI
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, description, location } = body;

    if (!name) {
      return NextResponse.json(
        { error: "Savings group name is required" },
        { status: 400 }
      );
    }

    // 🔐 SYSTEM HNI (must exist via prisma seed)
    const hni = await prisma.hNI.findFirst({
      where: { name: "HNI Finance" },
    });

    if (!hni) {
      return NextResponse.json(
        {
          error:
            "HNI not initialized. Run prisma seed to create system HNI.",
        },
        { status: 500 }
      );
    }

    const group = await prisma.savingsGroup.create({
      data: {
        name,
        description,
        location,
        hniId: hni.id,
        isActive: true, // explicit for clarity
      },
    });

    return NextResponse.json(group, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to create savings group" },
      { status: 500 }
    );
  }
}
