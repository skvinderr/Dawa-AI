import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Returns strictly ONE demo test account per role (Citizen, Chemist, Health Officer)
 * using the existing seeded accounts from PostgreSQL.
 */
export async function GET() {
  try {
    let [demoCitizen, demoShopkeeper, demoAdmin, fallbackStore] = await Promise.all([
      db.user.findFirst({
        where: { role: "CITIZEN", isDemoAccount: true },
        orderBy: { createdAt: "asc" },
      }),
      db.user.findFirst({
        where: { role: "SHOPKEEPER", isDemoAccount: true },
        include: { store: true },
        orderBy: { createdAt: "asc" },
      }),
      db.user.findFirst({
        where: { role: "ADMIN", isDemoAccount: true },
        orderBy: { createdAt: "asc" },
      }),
      db.store.findFirst({
        where: { type: "JAN_AUSHADHI" },
        orderBy: { createdAt: "asc" },
      }),
    ]);

    if (!demoCitizen) {
      demoCitizen = await db.user.findFirst({
        where: { role: "CITIZEN" },
        orderBy: { createdAt: "asc" },
      });
    }
    if (!demoShopkeeper) {
      demoShopkeeper = await db.user.findFirst({
        where: { role: "SHOPKEEPER" },
        include: { store: true },
        orderBy: { createdAt: "asc" },
      });
    }
    if (!demoAdmin) {
      demoAdmin = await db.user.findFirst({
        where: { role: "ADMIN" },
        orderBy: { createdAt: "asc" },
      });
    }

    const demoStore = demoShopkeeper?.store || fallbackStore;

    return NextResponse.json({
      success: true,
      citizens: demoCitizen
        ? [
            {
              id: demoCitizen.id,
              name: demoCitizen.name,
              age: demoCitizen.age,
              category: demoCitizen.displayCategory || demoCitizen.category || "Citizen",
              phone: demoCitizen.phone,
              email: demoCitizen.email,
              condition: demoCitizen.condition || "Type-2 Diabetes & Hypertension",
              scheme: demoCitizen.schemeSummary || "Ayushman Bharat PM-JAY Vay Vandana",
              district: demoCitizen.district,
              savedTotal: demoCitizen.savedTotal,
            },
          ]
        : [],
      stores: demoStore
        ? [
            {
              id: demoStore.id,
              userId: demoShopkeeper?.id,
              name: demoStore.name,
              ownerName: demoShopkeeper?.name || demoStore.ownerName,
              type: demoStore.type,
              license: demoStore.licenseNo || "UP/LKO/JAK/VERIFIED",
              area: `${demoStore.area}, Lucknow`,
              phone: demoShopkeeper?.phone || demoStore.phone,
              email: demoShopkeeper?.email,
              address: demoStore.address,
            },
          ]
        : [],
      admins: demoAdmin
        ? [
            {
              id: demoAdmin.id,
              name: demoAdmin.name,
              phone: demoAdmin.phone,
              email: demoAdmin.email,
              designation: demoAdmin.designation || "Chief Medical Officer (CMO), Lucknow",
              department:
                demoAdmin.department ||
                "Directorate of Medical & Health Services, Uttar Pradesh",
              jurisdiction: demoAdmin.jurisdiction || "Lucknow District (All 8 Tehsils)",
            },
          ]
        : [],
    });
  } catch (error) {
    console.error("Auth profiles API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load database profiles" },
      { status: 500 }
    );
  }
}
