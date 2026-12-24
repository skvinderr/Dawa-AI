import { ownedStore, denied } from "@/lib/access";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET inventory for a store or list of stores
export async function GET(request: Request) {
  try {
    const owned = await ownedStore();
    if (!owned) return denied();
    const { searchParams } = new URL(request.url);
    const storeId = searchParams.get("storeId");
    if (!storeId) {
      const stores = await db.store.findMany({
        where: { id: owned },
        select: {
          id: true,
          name: true,
          type: true,
          area: true,
          address: true,
          phone: true,
        },
        orderBy: { name: "asc" },
      });
      return NextResponse.json({
        success: true,
        myStoreId: owned,
        isDemoAccount: false,
        stores,
      });
    }

    if (storeId !== owned) return denied();
    const inventory = await db.inventory.findMany({
      where: { storeId },
      include: {
        medicine: {
          include: {
            salts: {
              include: {
                salt: true,
              },
            },
          },
        },
      },
      orderBy: {
        medicine: {
          brandName: "asc",
        },
      },
    });

    const store = await db.store.findUnique({
      where: { id: storeId },
      select: {
        id: true,
        name: true,
        type: true,
        area: true,
        phone: true,
        address: true,
      },
    });

    return NextResponse.json({
      success: true,
      store,
      inventory: inventory.map((inv) => ({
        id: inv.id,
        storeId: inv.storeId,
        medicineId: inv.medicineId,
        brandName: inv.medicine.brandName,
        manufacturer: inv.medicine.manufacturer,
        dosageForm: inv.medicine.dosageForm,
        packSize: inv.medicine.packSize,
        mrp: inv.medicine.mrp,
        sellingPrice: inv.sellingPrice,
        quantity: inv.quantity,
        batchNo: inv.batchNo,
        expiryDate: inv.expiryDate,
        isJanAushadhi: inv.medicine.isJanAushadhi,
        isGeneric: inv.medicine.isGeneric,
        salts: inv.medicine.salts.map((s) => ({
          name: s.salt.name,
          strength: s.strength,
        })),
      })),
    });
  } catch (error) {
    console.error("Shop inventory GET error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch shop inventory" },
      { status: 500 }
    );
  }
}

// PATCH update quantity or selling price
export async function PATCH(request: Request) {
  try {
    const owned = await ownedStore();
    if (!owned) return denied();
    const body = await request.json();
    const { inventoryId, quantity, sellingPrice } = body;

    if (!inventoryId) {
      return NextResponse.json(
        { success: false, error: "Inventory ID required" },
        { status: 400 }
      );
    }

    const dataToUpdate: any = {};
    if (typeof quantity === "number") {
      dataToUpdate.quantity = Math.max(0, quantity);
    }
    if (typeof sellingPrice === "number") {
      dataToUpdate.sellingPrice = Math.max(0, sellingPrice);
    }

    const updated = await db.inventory.update({
      where: { id: inventoryId, storeId: owned },
      data: dataToUpdate,
    });

    return NextResponse.json({ success: true, updated });
  } catch (error) {
    console.error("Shop inventory PATCH error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update inventory" },
      { status: 500 }
    );
  }
}

// POST add or replenish a medicine in a chemist store inventory
export async function POST(request: Request) {
  try {
    const owned = await ownedStore();
    if (!owned) return denied();
    const body = await request.json();
    const {
      storeId,
      medicineId,
      brandName,
      manufacturer = "Standard Pharma",
      dosageForm = "tablet",
      packSize = 10,
      mrp,
      sellingPrice,
      quantity,
      batchNo,
      expiryDate,
    } = body;

    if (storeId !== owned) return denied();
    if (!storeId) {
      return NextResponse.json(
        { success: false, error: "storeId is required" },
        { status: 400 }
      );
    }

    const cleanBatch = String(batchNo ?? "").trim();
    const cleanExpiry = new Date(expiryDate);
    if (!cleanBatch || !(cleanExpiry.getTime() > Date.now()) || !Number.isSafeInteger(Number(quantity)) ||
        Number(quantity) <= 0 || !Number.isFinite(Number(sellingPrice)) || Number(sellingPrice) <= 0) {
      return NextResponse.json({ success: false, error: "Check batch, expiry, quantity and price" }, { status: 400 });
    }
    let resolvedMedicineId = medicineId as string | undefined;
    if (!resolvedMedicineId && brandName) {
      const newMed = await db.medicine.create({
        data: {
          brandName: String(brandName).trim(),
          manufacturer: String(manufacturer).trim(),
          dosageForm: String(dosageForm).trim(),
          packSize: Number(packSize) || 10,
          mrp: Number(mrp) || Number(sellingPrice) || 50,
          isGeneric: false,
          isJanAushadhi: false,
        },
      });
      resolvedMedicineId = newMed.id;
    }

    if (!resolvedMedicineId) {
      return NextResponse.json(
        { success: false, error: "Select a medicine or provide a brand name" },
        { status: 400 }
      );
    }

    const created = await db.inventory.upsert({
      where: {
        storeId_medicineId_batchNo: {
          storeId,
          medicineId: resolvedMedicineId,
          batchNo: cleanBatch,
        },
      },
      update: {
        quantity: { increment: Math.max(0, Number(quantity) || 0) },
        sellingPrice: Math.max(0, Number(sellingPrice) || 0),
        expiryDate: cleanExpiry,
      },
      create: {
        storeId,
        medicineId: resolvedMedicineId,
        quantity: Math.max(0, Number(quantity) || 0),
        sellingPrice: Math.max(0, Number(sellingPrice) || 0),
        batchNo: cleanBatch,
        expiryDate: cleanExpiry,
      },
    });

    return NextResponse.json({ success: true, inventory: created });
  } catch (error) {
    console.error("Shop inventory POST error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to add medicine to store stock" },
      { status: 500 }
    );
  }
}
