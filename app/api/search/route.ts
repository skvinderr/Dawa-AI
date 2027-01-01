import { NextRequest, NextResponse } from "next/server";
import { db, isStoreOpenNow } from "@/lib/db";
import { getSessionFromCookies } from "@/lib/auth";
import {
  getAreaCoordinates,
  getDistanceKm,
  findClosestAreaName,
} from "@/lib/locations";

export const dynamic = "force-dynamic";

export interface SearchStoreOffering {
  storeId: string;
  storeName: string;
  storeType: string;
  area: string;
  address: string;
  phone: string;
  openHours: string;
  isOpenNow: boolean;
  lat: number;
  lng: number;
  sellingPrice: number;
  mrp: number;
  discountPercent: number;
  quantity: number;
  distanceKm: number;
  inSelectedArea: boolean;
  isNearest: boolean;
  isLowestPrice: boolean;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q")?.trim() || "";
    const areaParam = searchParams.get("area")?.trim() || "";
    const latParam = searchParams.get("lat");
    const lngParam = searchParams.get("lng");
    const sortParam = searchParams.get("sort") || "nearest"; // nearest | lowest_price | discount

    const parsedLat = latParam ? parseFloat(latParam) : NaN;
    const parsedLng = lngParam ? parseFloat(lngParam) : NaN;
    const hasGps = !Number.isNaN(parsedLat) && !Number.isNaN(parsedLng);

    const resolvedArea =
      areaParam ||
      (hasGps ? findClosestAreaName(parsedLat, parsedLng) : "Hazratganj");

    const refCoords = hasGps
      ? { lat: parsedLat, lng: parsedLng }
      : getAreaCoordinates(resolvedArea);

    let medicines;

    if (!query) {
      medicines = await db.medicine.findMany({
        take: 12,
        include: {
          salts: {
            include: { salt: true },
          },
          inventory: {
            where: { quantity: { gt: 0 }, expiryDate: { gt: new Date() }, store: { isVerified: true } },
            include: { store: true },
          },
        },
        orderBy: { mrp: "desc" },
      });
    } else {
      medicines = await db.medicine.findMany({
        where: {
          OR: [
            { nameHi: { contains: query, mode: "insensitive" } },
            { brandName: { contains: query, mode: "insensitive" } },
            {
              salts: {
                some: {
                  salt: {
                    name: { contains: query, mode: "insensitive" },
                  },
                },
              },
            },
          ],
        },
        include: {
          salts: {
            include: { salt: true },
          },
          inventory: {
            where: { quantity: { gt: 0 }, expiryDate: { gt: new Date() }, store: { isVerified: true } },
            include: { store: true },
          },
        },
        take: 20,
      });

      // Log SearchEvent telemetry with resolved coordinates and authenticated user
      try {
        const session = getSessionFromCookies();
        await db.searchEvent.create({
          data: {
            query,
            area: resolvedArea,
            lat: refCoords.lat,
            lng: refCoords.lng,
            userId: session?.userId || null,
            medicineId: medicines.length > 0 ? medicines[0].id : null,
            saltId:
              medicines.length > 0 && medicines[0].salts.length > 0
                ? medicines[0].salts[0].saltId
                : null,
          },
        });
      } catch (logErr) {
        console.warn("SearchEvent logging skipped:", logErr);
      }
    }

    const now = new Date();

    const formatted = medicines.map((m) => {
      // Deduplicate by storeId (keep best/lowest-price batch if multiple batches exist)
      const byStore = new Map<string, (typeof m.inventory)[number]>();
      for (const inv of m.inventory) {
        const existing = byStore.get(inv.storeId);
        if (!existing || inv.sellingPrice < existing.sellingPrice) {
          byStore.set(inv.storeId, inv);
        }
      }

      const rawOfferings: SearchStoreOffering[] = Array.from(byStore.values()).map(
        (inv) => {
          const dist = getDistanceKm(
            refCoords.lat,
            refCoords.lng,
            inv.store.lat,
            inv.store.lng
          );
          const discountPercent =
            m.mrp > 0 && inv.sellingPrice < m.mrp
              ? Math.round(((m.mrp - inv.sellingPrice) / m.mrp) * 100)
              : 0;
          const inSelectedArea =
            inv.store.area.toLowerCase() === resolvedArea.toLowerCase();

          return {
            storeId: inv.store.id,
            storeName: inv.store.name,
            storeType: inv.store.type,
            area: inv.store.area,
            address: inv.store.address,
            phone: inv.store.phone,
            openHours: inv.store.openHours,
            isOpenNow: isStoreOpenNow(inv.store.openHours, now),
            lat: inv.store.lat,
            lng: inv.store.lng,
            sellingPrice: Number(inv.sellingPrice.toFixed(2)),
            mrp: m.mrp,
            discountPercent,
            quantity: inv.quantity,
            distanceKm: dist,
            inSelectedArea,
            isNearest: false,
            isLowestPrice: false,
          };
        }
      );

      if (rawOfferings.length > 0) {
        const minDistance = Math.min(...rawOfferings.map((o) => o.distanceKm));
        const minPrice = Math.min(...rawOfferings.map((o) => o.sellingPrice));

        for (const o of rawOfferings) {
          o.isNearest = o.distanceKm === minDistance;
          o.isLowestPrice = o.sellingPrice === minPrice;
        }
      }

      // Sort offerings: in-area first when sorting by nearest, or strictly by price/discount
      rawOfferings.sort((a, b) => {
        if (sortParam === "lowest_price") {
          if (a.sellingPrice !== b.sellingPrice) return a.sellingPrice - b.sellingPrice;
          return a.distanceKm - b.distanceKm;
        }
        if (sortParam === "discount") {
          if (a.discountPercent !== b.discountPercent) return b.discountPercent - a.discountPercent;
          return a.distanceKm - b.distanceKm;
        }
        // Default: nearest distance first
        if (a.distanceKm !== b.distanceKm) return a.distanceKm - b.distanceKm;
        return a.sellingPrice - b.sellingPrice;
      });

      const nearestStore =
        rawOfferings.length > 0
          ? [...rawOfferings].sort((a, b) => a.distanceKm - b.distanceKm)[0]
          : null;

      const lowestPriceStore =
        rawOfferings.length > 0
          ? [...rawOfferings].sort((a, b) =>
              a.sellingPrice !== b.sellingPrice
                ? a.sellingPrice - b.sellingPrice
                : a.distanceKm - b.distanceKm
            )[0]
          : null;

      const areaMatchesCount = rawOfferings.filter((o) => o.inSelectedArea).length;

      return {
        id: m.id,
        brandName: m.brandName,
        manufacturer: m.manufacturer,
        dosageForm: m.dosageForm,
        packSize: m.packSize,
        mrp: m.mrp,
        unitPrice: Number((m.mrp / Math.max(1, m.packSize)).toFixed(2)),
        isJanAushadhi: m.isJanAushadhi,
        isGeneric: m.isGeneric,
        isScheduledPriceControlled: m.isScheduledPriceControlled,
        ceilingPrice: m.ceilingPrice,
        salts: m.salts.map((s) => ({
          name: s.salt.name,
          strength: s.strength,
          category: s.salt.category,
          isNarrowTherapeuticIndex: s.salt.isNarrowTherapeuticIndex,
        })),
        inStockCount: rawOfferings.length,
        areaStockCount: areaMatchesCount,
        lowestPrice: lowestPriceStore ? lowestPriceStore.sellingPrice : m.mrp,
        nearestStore,
        lowestPriceStore,
        stores: rawOfferings,
      };
    });

    // Fetch all verified stores near the reference coordinates for the interactive map
    const allStores = await db.store.findMany({
      where: { isVerified: true },
      orderBy: { name: "asc" },
    });

    const nearbyAreaStores = allStores
      .map((s) => ({
        storeId: s.id,
        storeName: s.name,
        storeType: s.type,
        area: s.area,
        address: s.address,
        phone: s.phone,
        openHours: s.openHours,
        isOpenNow: isStoreOpenNow(s.openHours, now),
        lat: s.lat,
        lng: s.lng,
        distanceKm: getDistanceKm(refCoords.lat, refCoords.lng, s.lat, s.lng),
        inSelectedArea: s.area.toLowerCase() === resolvedArea.toLowerCase(),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);

    return NextResponse.json({
      success: true,
      query,
      area: resolvedArea,
      referenceLocation: {
        lat: refCoords.lat,
        lng: refCoords.lng,
        isGps: hasGps,
        label: hasGps ? `Live GPS (${resolvedArea} zone)` : `${resolvedArea}, Lucknow`,
      },
      count: formatted.length,
      medicines: formatted,
      areaStores: nearbyAreaStores,
    });
  } catch (error: any) {
    console.error("Search API error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Search failed" },
      { status: 500 }
    );
  }
}
