import { ownedStore, denied } from "@/lib/access";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

// Haversine distance in kilometers
function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

export async function GET(request: Request) {
  try {
    const owned = await ownedStore();
    if (!owned) return denied();
    const { searchParams } = new URL(request.url);
    const storeIdParam = searchParams.get("storeId") || owned;
    if (storeIdParam !== owned) return denied();

    // Fetch store
    let store = null;
    if (storeIdParam) {
      store = await db.store.findUnique({
        where: { id: storeIdParam },
        include: {
          inventory: {
            include: {
              medicine: true,
            },
          },
        },
      });
    }



    if (!store) {
      return NextResponse.json(
        { success: false, error: "No stores found" },
        { status: 404 }
      );
    }

    const now = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // 1. Demand Panel: Search events in the last 7 days within 3 km of the shop
    const recentSearches = await db.searchEvent.findMany({
      where: {
        createdAt: {
          gte: sevenDaysAgo,
        },
      },
      include: {
        medicine: true,
        salt: true,
      },
    });

    // Filter within 3 km distance
    const nearbySearches = recentSearches.filter((ev) => {
      const dist = getDistanceKm(store!.lat, store!.lng, ev.lat, ev.lng);
      return dist <= 3.0;
    });

    // Aggregate counts by medicine/query
    const demandCountMap: Record<
      string,
      {
        name: string;
        medicineId: string | null;
        count: number;
        sampleDist: number;
      }
    > = {};

    nearbySearches.forEach((ev) => {
      const name = ev.medicine?.brandName || ev.salt?.name;
      if (!name) return;
      const key = name.toLowerCase().trim();
      const dist = getDistanceKm(store!.lat, store!.lng, ev.lat, ev.lng);

      if (!demandCountMap[key]) {
        demandCountMap[key] = {
          name,
          medicineId: ev.medicineId,
          count: 0,
          sampleDist: Math.ceil(dist),
        };
      }
      demandCountMap[key].count += 1;
    });

    // Check if store currently stocks this item
    const inventoryMap = new Map<string, number>();
    store.inventory.forEach((inv) => {
      if (inv.expiryDate <= new Date()) return;
      const key = inv.medicine.brandName.toLowerCase();
      inventoryMap.set(key, (inventoryMap.get(key) || 0) + inv.quantity);
      if (inv.medicineId) {
        inventoryMap.set(inv.medicineId, (inventoryMap.get(inv.medicineId) || 0) + inv.quantity);
      }
    });

    const demandItems = Object.values(demandCountMap).filter(item => item.count >= 5)
      .sort((a, b) => b.count - a.count)
      .slice(0, 8)
      .map((item) => {
        const stockQty =
          (item.medicineId && inventoryMap.get(item.medicineId)) ||
          inventoryMap.get(item.name.toLowerCase()) ||
          0;
        const stocksThis = stockQty > 0;

        return {
          name: item.name,
          medicineId: item.medicineId,
          searchCount: item.count,
          distanceKm: item.sampleDist,
          trend: "—",
          isTrendUp: false,
          stocksThis,
          currentStock: stockQty,
        };
      });

    // No notification requests have been collected yet.
    const unmetDemand: never[] = [];

    // 3. Stock Health: Low stock, Out of stock, and Near-Expiry (<= 60 days)
    const sixtyDaysFromNow = new Date();
    sixtyDaysFromNow.setDate(sixtyDaysFromNow.getDate() + 60);

    const lowStockItems: any[] = [];
    const outOfStockItems: any[] = [];
    const nearExpiryItems: any[] = [];

    store.inventory.forEach((inv) => {
      const med = inv.medicine;

      if (inv.quantity === 0) {
        outOfStockItems.push({
          id: inv.id,
          medicineId: med.id,
          brandName: med.brandName,
          dosageForm: med.dosageForm,
          mrp: med.mrp,
          sellingPrice: inv.sellingPrice,
        });
      } else if (inv.quantity < 10) {
        lowStockItems.push({
          id: inv.id,
          medicineId: med.id,
          brandName: med.brandName,
          quantity: inv.quantity,
          dosageForm: med.dosageForm,
          mrp: med.mrp,
          sellingPrice: inv.sellingPrice,
        });
      }

      // Check near-expiry within 60 days
      const expiry = new Date(inv.expiryDate);
      if (expiry <= sixtyDaysFromNow && inv.quantity > 0) {
        const diffMs = expiry.getTime() - now.getTime();
        const daysLeft = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)));
        const discountPercent = daysLeft <= 30 ? 35 : 25;
        const suggestedDiscountedPrice = Number(
          (inv.sellingPrice * (1 - discountPercent / 100)).toFixed(2)
        );

        nearExpiryItems.push({
          id: inv.id,
          medicineId: med.id,
          brandName: med.brandName,
          batchNo: inv.batchNo,
          expiryDate: inv.expiryDate,
          quantity: inv.quantity,
          daysLeft,
          sellingPrice: inv.sellingPrice,
          suggestedDiscountPercent: discountPercent,
          suggestedDiscountedPrice,
        });
      }
    });

    // Sort near expiry by days left
    nearExpiryItems.sort((a, b) => a.daysLeft - b.daysLeft);

    // 4. Revenue Snapshot from completed orders
    const completedOrders = await db.order.findMany({
      where: {
        storeId: store.id,
        status: "COMPLETED",
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 60,
    });

    // Group completed orders by day of week from real database records
    const revenueByDayMap: Record<string, { date: string; revenue: number; orders: number; savings: number }> = {};

    const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    dayNames.forEach((d) => {
      revenueByDayMap[d] = {
        date: d,
        revenue: 0,
        orders: 0,
        savings: 0,
      };
    });

    completedOrders.forEach((o) => {
      const day = new Date(o.createdAt).toLocaleDateString("en-US", { weekday: "short" });
      if (revenueByDayMap[day]) {
        revenueByDayMap[day].revenue = Number((revenueByDayMap[day].revenue + o.totalPaid).toFixed(2));
        revenueByDayMap[day].orders += 1;
        revenueByDayMap[day].savings = Number((revenueByDayMap[day].savings + o.savings).toFixed(2));
      }
    });

    const revenueSnapshot = Object.values(revenueByDayMap);

    const totalRevenue = Number(
      completedOrders.reduce((acc, o) => acc + o.totalPaid, 0).toFixed(2)
    );
    const totalOrdersCount = completedOrders.length;
    const totalSavingsGiven = Number(
      completedOrders.reduce((acc, o) => acc + o.savings, 0).toFixed(2)
    );

    return NextResponse.json({
      success: true,
      store: {
        id: store.id,
        name: store.name,
        type: store.type,
        area: store.area,
        lat: store.lat,
        lng: store.lng,
        phone: store.phone,
      },
      demandPanel: {
        timeframe: "Last 7 Days",
        radiusKm: 3.0,
        totalSearchesAnalyzed: nearbySearches.length,
        items: demandItems,
      },
      unmetDemand,
      stockHealth: {
        lowStockCount: lowStockItems.length,
        lowStockItems,
        outOfStockCount: outOfStockItems.length,
        outOfStockItems,
        nearExpiryCount: nearExpiryItems.length,
        nearExpiryItems,
      },
      revenueSnapshot: {
        totalRevenue: Math.round(totalRevenue),
        totalOrdersCount,
        totalSavingsGiven: Math.round(totalSavingsGiven),
        chartData: revenueSnapshot,
      },
    });
  } catch (error) {
    console.error("Shop dashboard error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load shop dashboard data" },
      { status: 500 }
    );
  }
}
