// prisma/seed.ts
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Running Prisma seed...");

  // 1️⃣ Ensure ONE HNI exists
  const hniName = "HNI Finance";

  let hni = await prisma.hNI.findFirst({
    where: { name: hniName },
  });

  if (!hni) {
    hni = await prisma.hNI.create({
      data: {
        name: hniName,
        description: "System-level HNI aggregation entity",
      },
    });

    console.log("✅ HNI created:", hni.id);
  } else {
    console.log("ℹ️ HNI already exists:", hni.id);
  }

  console.log("🌱 Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
