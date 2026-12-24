import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { LUCKNOW_AREA_COORDS } from "@/lib/locations";
import { optimizePrescriptionBasket } from "@/lib/basket";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const medicines: Array<{
      id: string;
      name: string;
      probable_brand?: string;
      salt?: string;
      strength?: string;
      confidence?: string;
      dosageForm?: string;
    }> = body.medicines || [];

    if (typeof body.area !== "string" || !Object.prototype.hasOwnProperty.call(LUCKNOW_AREA_COORDS, body.area)) {
      return NextResponse.json({ success: false, error: "Select a supported area" }, { status: 400 });
    }
    const { lat: userLat, lng: userLng } = LUCKNOW_AREA_COORDS[body.area];

    // Fetch all active medicines with salts and stores inventory from DB
    const allDbMedicines = await db.medicine.findMany({
      include: {
        salts: {
          include: {
            salt: true,
          },
        },
        inventory: {
          where: { quantity: { gt: 0 }, expiryDate: { gt: new Date() }, store: { isVerified: true } },
          include: {
            store: true,
          },
        },
      },
    });

    if (!Array.isArray(medicines) || !medicines.length || medicines.length > 50) {
      return NextResponse.json({ success: false }, { status: 400 });
    }
    const norm = (value?: string) => value?.trim().toLowerCase().replace(/\s+/g, " ") || "";
    const matched = medicines.map(med => {
      if (med.confidence !== "high" || !norm(med.name) || !norm(med.strength) || !norm(med.dosageForm)) return null;
      const candidates = allDbMedicines.filter(m =>
        norm(m.brandName) === norm(med.name) && norm(m.dosageForm) === norm(med.dosageForm) &&
        m.salts.length > 0 && norm(m.salts.map(s => s.strength).join(" + ")) === norm(med.strength) &&
        (!norm(med.salt) || norm(m.salts.map(s => s.salt.name).join(" + ")) === norm(med.salt))
      );
      if (candidates.length !== 1) return null;
      const primaryMedicine = candidates[0];
      // Calculate lowest available price in nearby inventory
      let lowestAvailablePrice = primaryMedicine.mrp;
      let inStockStoresCount = 0;
      if (primaryMedicine.inventory.length > 0) {
        lowestAvailablePrice = Math.min(...primaryMedicine.inventory.map((i) => i.sellingPrice));
        inStockStoresCount = primaryMedicine.inventory.length;
      }

      return {
        prescribedName: med.name,
        extractedItem: med,
        dbMedicine: {
          id: primaryMedicine.id,
          brandName: primaryMedicine.brandName,
          manufacturer: primaryMedicine.manufacturer,
          dosageForm: primaryMedicine.dosageForm,
          packSize: primaryMedicine.packSize,
          mrp: primaryMedicine.mrp,
          isJanAushadhi: primaryMedicine.isJanAushadhi,
          isGeneric: primaryMedicine.isGeneric,
          lowestPrice: lowestAvailablePrice,
          inStockCount: inStockStoresCount,
          salts: primaryMedicine.salts.map((s) => ({
            name: s.salt.name,
            strength: s.strength,
            category: s.salt.category,
            isNarrowTherapeuticIndex: s.salt.isNarrowTherapeuticIndex,
          })),
        },
        // Never infer an alternative from a scan. Reviewed alternatives use /api/substitutes.
        genericSubstitute: null,
      };
    });
    const matchedMedicines = matched.filter((m): m is NonNullable<typeof m> => m !== null);
    if (matchedMedicines.length !== medicines.length) {
      return NextResponse.json({ success: false, error: "Some items need pharmacist review. No basket was created." }, { status: 422 });
    }

    // Run basket optimization for all requested medicines
    const requestedItemsForBasket = matchedMedicines.map((m) => ({
      id: m.dbMedicine.id,
      name: m.dbMedicine.brandName,
      mrp: m.dbMedicine.mrp,
    }));

    const basketResult = await optimizePrescriptionBasket(
      requestedItemsForBasket,
      userLat,
      userLng
    );

    return NextResponse.json({
      success: true,
      matches: matchedMedicines,
      basket: basketResult,
    });
  } catch (error: any) {
    console.error("Prescription match route error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to match medicines" },
      { status: 500 }
    );
  }
}
