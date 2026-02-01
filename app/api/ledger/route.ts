import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import {
  Prisma,
  LedgerEntryType,
} from "@prisma/client";

/**
 * POST /api/ledger
 * Creates a new ledger entry.
 * Prevents duplicate external payment records.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      amount,
      entryType,
      description,
      source,
      reference,
      recordedBy,
      savingsGroupId,
      memberId,
    } = body;

    if (!amount || !entryType || !description || !source) {
      return NextResponse.json(
        { error: "amount, entryType, description, and source are required" },
        { status: 400 }
      );
    }

    // External payments MUST have a reference
    if (source !== "manual" && !reference) {
      return NextResponse.json(
        { error: "reference is required for external payments" },
        { status: 400 }
      );
    }

    const entry = await prisma.ledgerEntry.create({
      data: {
        amount,
        entryType,
        description,
        source,
        reference,
        recordedBy: recordedBy ?? "system",
        savingsGroupId,
        memberId,
      },
    });

    return NextResponse.json(entry, { status: 201 });
  } catch (error: any) {
    // ✅ Handle duplicate external payment safely
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { message: "Payment already recorded" },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}

/**
 * GET /api/ledger
 *
 * Optional query params:
 * - memberId
 * - savingsGroupId
 * - entryType (CREDIT | DEBIT)
 *
 * Read-only. Immutable source of truth.
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const memberId = searchParams.get("memberId") || undefined;
    const savingsGroupId =
      searchParams.get("savingsGroupId") || undefined;
    const entryTypeParam = searchParams.get("entryType");

    // ✅ Narrow entryType safely
    let entryType: LedgerEntryType | undefined;

    if (
      entryTypeParam === LedgerEntryType.CREDIT ||
      entryTypeParam === LedgerEntryType.DEBIT
    ) {
      entryType = entryTypeParam;
    }

    const where: Prisma.LedgerEntryWhereInput = {
      ...(memberId && { memberId }),
      ...(savingsGroupId && { savingsGroupId }),
      ...(entryType && { entryType }),
    };

    const entries = await prisma.ledgerEntry.findMany({
      where,
      include: {
        savingsGroup: {
          select: { name: true },
        },
        member: {
          select: {
            memberNumber: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        entryDate: "desc",
      },
    });

    return NextResponse.json(entries);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to load ledger" },
      { status: 500 }
    );
  }
}
