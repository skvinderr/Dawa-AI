import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { actor } from "@/lib/access";

export const dynamic = "force-dynamic";

// GET citizen orders scoped strictly to authenticated session user
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = (await actor("CITIZEN"))?.id;
    const status = searchParams.get("status");

    if (!userId) {
      return NextResponse.json({
        success: true,
        requiresAuth: true,
        orders: [],
      });
    }

    const whereClause: any = { userId };
    if (status) {
      whereClause.status = status;
    }

    const orders = await db.order.findMany({
      where: whereClause,
      include: {
        store: {
          select: {
            id: true,
            name: true,
            area: true,
            address: true,
            phone: true,
            type: true,
          },
        },
        items: {
          include: {
            medicine: {
              select: {
                id: true,
                brandName: true,
                dosageForm: true,
                packSize: true,
                isJanAushadhi: true,
                mrp: true,
              },
            },
          },
        },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const now = new Date();

    const formattedOrders = orders.map((o) => {
      const isExpired =
        ["HOLD_REQUESTED", "CONFIRMED", "READY"].includes(o.status) &&
        o.holdExpiresAt !== null &&
        new Date(o.holdExpiresAt) < now;

      return {
        id: o.id,
        userId: o.userId,
        storeId: o.storeId,
        storeName: o.store.name,
        storeArea: o.store.area,
        storeAddress: o.store.address,
        storePhone: o.store.phone,
        storeType: o.store.type,
        status: isExpired ? "CANCELLED" : o.status,
        mode: o.mode,
        createdAt: o.createdAt.toISOString(),
        holdExpiresAt: o.holdExpiresAt ? o.holdExpiresAt.toISOString() : null,
        isExpired,
        totalPaid: o.totalPaid,
        totalMrpBaseline: o.totalMrpBaseline,
        savings: o.savings,
        items: o.items.map((i) => ({
          id: i.id,
          medicineId: i.medicineId,
          brandName: i.medicine.brandName,
          dosageForm: i.medicine.dosageForm,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          baselinePrice: i.baselinePrice,
          isJanAushadhi: i.medicine.isJanAushadhi,
          mrp: i.medicine.mrp,
        })),
        lastMessage: o.messages[0]
          ? {
              text: o.messages[0].text,
              senderRole: o.messages[0].senderRole,
              createdAt: o.messages[0].createdAt.toISOString(),
            }
          : null,
      };
    });

    return NextResponse.json({
      success: true,
      orders: formattedOrders,
    });
  } catch (error) {
    console.error("Orders GET error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

// POST create 2-hour hold reservation / order
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      storeId,
      mode = "PICKUP",
      paymentMethod = "PAY_AT_STORE",
      deliveryAddress,
      deliveryEta = "30-45 mins",
      items = [],
    } = body;
    const userId = (await actor("CITIZEN"))?.id;

    if (!storeId || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "storeId and at least one item required" },
        { status: 400 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Please sign in to reserve medicines." },
        { status: 401 }
      );
    }

    const store = await db.store.findUnique({
      where: { id: storeId, isVerified: true },
    });
    if (!store) {
      return NextResponse.json(
        { success: false, error: "Store not found" },
        { status: 404 }
      );
    }

    if ((mode === "DELIVERY" && (typeof deliveryAddress !== "string" || !deliveryAddress.trim())) ||
        !["PICKUP", "DELIVERY"].includes(mode) || items.length > 100 ||
        items.some(item => typeof item?.medicineId !== "string" || !item.medicineId ||
          !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 10000)) {
      return NextResponse.json({ success: false, error: "Invalid order details" }, { status: 400 });
    }

    const createdOrder = await db.$transaction(async tx => {
      const lines = [];
      let subtotal = 0;
      let baseline = 0;
      for (const item of [...items].sort((a,b) => a.medicineId.localeCompare(b.medicineId))) {
        const batches = await tx.inventory.findMany({
          where: { storeId, medicineId: item.medicineId, quantity: { gt: 0 }, expiryDate: { gt: new Date() } },
          include: { medicine: { select: { mrp: true } } },
          orderBy: [{ sellingPrice: "asc" }, { expiryDate: "asc" }, { id: "asc" }],
        });
        let remaining = item.quantity;
        for (const batch of batches) {
          const quantity = Math.min(remaining, batch.quantity);
          const price = Math.round(batch.sellingPrice * 100);
          if (price <= 0 || price !== Math.round(Number(item.unitPrice) * 100)) throw new Error("STOCK_CHANGED");
          const claimed = await tx.inventory.updateMany({
            where: { id: batch.id, storeId, sellingPrice: batch.sellingPrice,
              quantity: { gte: quantity }, expiryDate: { gt: new Date() } },
            data: { quantity: { decrement: quantity } },
          });
          if (claimed.count !== 1) throw new Error("STOCK_CHANGED");
          subtotal += price * quantity;
          baseline += Math.round(batch.medicine.mrp * 100) * quantity;
          lines.push({ medicineId: batch.medicineId, inventoryId: batch.id,
            quantity, unitPrice: price / 100, baselinePrice: batch.medicine.mrp });
          remaining -= quantity;
          if (!remaining) break;
        }
        if (remaining) throw new Error("STOCK_CHANGED");
      }
      const totalPaid = (subtotal + (mode === "DELIVERY" && subtotal <= 30000 ? 3000 : 0)) / 100;
      const totalMrpBaseline = baseline / 100;
      const savings = Math.max(0, baseline - subtotal) / 100;
      const holdExpiresAt = new Date(Date.now() + 7200000);
      // Create Order
      const newOrder = await tx.order.create({
        data: {
          userId,
          storeId,
          status: "HOLD_REQUESTED",
          mode,
          holdExpiresAt,
          totalPaid,
          totalMrpBaseline,
          savings,
          items: {
            create: lines,
          },
        },
        include: {
          items: {
            include: { medicine: true },
          },
        },
      });

      // Create system/citizen notification message in thread
      const detailsMsg =
        mode === "DELIVERY"
          ? `Hold requested for 2 hours (Delivery to: ${deliveryAddress || "Lucknow"}, ETA: ${deliveryEta}). Payment: ${paymentMethod}.`
          : `Hold requested for 2 hours (Store Counter Pickup). Payment: ${paymentMethod}.`;

      await tx.message.create({
        data: {
          orderId: newOrder.id,
          storeId,
          userId,
          senderRole: "CITIZEN",
          text: detailsMsg,
        },
      });

      return newOrder;
    });

    return NextResponse.json({
      success: true,
      order: {
        id: createdOrder.id,
        status: createdOrder.status,
        mode: createdOrder.mode,
        holdExpiresAt: createdOrder.holdExpiresAt?.toISOString(),
        totalPaid: createdOrder.totalPaid,
        totalMrpBaseline: createdOrder.totalMrpBaseline,
        savings: createdOrder.savings,
        itemsCount: createdOrder.items.length,
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "STOCK_CHANGED") {
      return NextResponse.json({ success: false, error: "Stock or pricing changed. Refresh your cart." }, { status: 409 });
    }
    console.error("Order creation error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to place medicine hold order" },
      { status: 500 }
    );
  }
}
