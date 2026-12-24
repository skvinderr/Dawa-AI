import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const store = await db.store.findFirst({
      where: { type: "JAN_AUSHADHI", isVerified: true },
      orderBy: { createdAt: "asc" },
    });

    if (!store) {
      return NextResponse.json({
        success: true,
        store: null,
        cartItems: [],
        nudge: null,
      });
    }

    const inventoryRows = await db.inventory.findMany({
      where: {
        storeId: store.id,
        quantity: { gt: 0 },
      },
      include: {
        medicine: {
          include: {
            salts: true,
          },
        },
      },
      take: 10,
    });

    // Pick up to 3 medicines for starter checkout cart
    const janItems = inventoryRows.filter((r) => r.medicine.isJanAushadhi).slice(0, 2);
    const brandedItem = inventoryRows.find((r) => !r.medicine.isJanAushadhi) || inventoryRows[2];
    const selected = [...janItems, ...(brandedItem ? [brandedItem] : [])].slice(0, 3);

    const cartItems = await Promise.all(
      selected.map(async (row) => {
        let baseline = row.medicine.mrp;
        if (row.medicine.isJanAushadhi && row.medicine.salts[0]) {
          const brandedMatch = await db.medicine.findFirst({
            where: {
              isGeneric: false,
              isJanAushadhi: false,
              salts: { some: { saltId: row.medicine.salts[0].saltId } },
            },
            orderBy: { mrp: "desc" },
          });
          if (brandedMatch && brandedMatch.mrp > row.sellingPrice) {
            baseline = brandedMatch.mrp;
          }
        }
        return {
          medicineId: row.medicine.id,
          medicineName: `${row.medicine.brandName} (${row.medicine.packSize} Units)`,
          quantity: 1,
          actualPrice: row.sellingPrice,
          baselinePrice: baseline,
          highestNearbyPrice: baseline,
        };
      })
    );

    // Optional live substitute nudge based on Telmisartan if present
    const telmaBranded = await db.medicine.findFirst({
      where: { brandName: { contains: "Telma", mode: "insensitive" } },
    });
    const telmaGeneric = await db.medicine.findFirst({
      where: { brandName: { contains: "Jan Aushadhi Telmisartan", mode: "insensitive" } },
    });

    const nudge =
      telmaBranded && telmaGeneric
        ? {
            medicineName: telmaBranded.brandName,
            substituteName: telmaGeneric.brandName,
            storeName: store.name,
            distanceKm: 1.2,
            potentialSavings: Number(Math.max(0, telmaBranded.mrp - telmaGeneric.mrp).toFixed(1)),
            substitutePrice: telmaGeneric.mrp,
          }
        : null;

    return NextResponse.json({
      success: true,
      store: {
        id: store.id,
        name: store.name,
        area: `${store.area}, Lucknow`,
      },
      cartItems,
      nudge,
    });
  } catch (error) {
    console.error("Orders defaults API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load default checkout data" },
      { status: 500 }
    );
  }
}
