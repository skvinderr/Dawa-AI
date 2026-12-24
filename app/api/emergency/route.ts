import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getDistanceKm, getAreaCoordinates } from "@/lib/locations";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const latParam = parseFloat(searchParams.get("lat") || "");
    const lngParam = parseFloat(searchParams.get("lng") || "");
    const center = getAreaCoordinates("Hazratganj");
    const refLat = Number.isNaN(latParam) ? center.lat : latParam;
    const refLng = Number.isNaN(lngParam) ? center.lng : lngParam;

    const emergencyMeds = await db.medicine.findMany({
      where: { isEmergency: true },
      include: {
        inventory: {
          where: { quantity: { gt: 0 }, expiryDate: { gt: new Date() }, store: { isVerified: true } },
          include: { store: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    const medicines = emergencyMeds.map((med) => {
      const facilitiesMap = new Map<string, any>();

      for (const inv of med.inventory) {
        if (facilitiesMap.has(inv.store.id)) continue;
        const distanceKm = Number(
          getDistanceKm(refLat, refLng, inv.store.lat, inv.store.lng).toFixed(1)
        );
        facilitiesMap.set(inv.store.id, {
          storeId: inv.store.id,
          name: inv.store.name,
          type: inv.store.type,
          address: inv.store.address,
          area: inv.store.area,
          distanceKm,
          phone: inv.store.phone.replace(/\s+/g, ""),
          inStock: inv.quantity > 0,
          stockQty: inv.quantity,
          coldChainVerified: inv.store.coldChainVerified,
          open24x7: inv.store.open24x7,
          lat: inv.store.lat,
          lng: inv.store.lng,
        });
      }

      const facilities = Array.from(facilitiesMap.values())
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 6);

      return {
        id: med.emergencyCode || med.id,
        nameEn: med.brandName,
        nameHi: med.nameHi || med.brandName,
        categoryEn: med.emergencyCategoryEn || "Emergency Care",
        categoryHi: med.emergencyCategoryHi || "आपातकालीन सेवा",
        indicationEn: med.indicationEn || "",
        indicationHi: med.indicationHi || "",
        facilities,
      };
    });

    return NextResponse.json({
      success: true,
      medicines,
    });
  } catch (error) {
    console.error("Emergency medicines API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load 24x7 emergency stock" },
      { status: 500 }
    );
  }
}
