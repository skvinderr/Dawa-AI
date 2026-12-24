import { ownedStore, denied } from "@/lib/access";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const owned = await ownedStore();
    if (!owned) return denied();
    const body = await request.json();
    const { storeId, items = [] } = body;

    if (storeId !== owned) return denied();
    if (!storeId || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "storeId and at least one item required" },
        { status: 400 }
      );
    }

    if (items.some(item => !item?.batchNo?.trim() || !item.expiryDate ||
      !(Date.parse(item.expiryDate) > Date.now()) || !Number.isSafeInteger(Number(item.quantity)) ||
      Number(item.quantity) < 1 || !Number.isFinite(Number(item.sellingPrice)) || Number(item.sellingPrice) <= 0)) {
      return NextResponse.json({ success: false, error: "Check batch, future expiry, quantity and price." }, { status: 400 });
    }
    const store = await db.store.findUnique({
      where: { id: storeId },
    });
    if (!store) {
      return NextResponse.json(
        { success: false, error: "Pharmacy store not found" },
        { status: 404 }
      );
    }

    let updatedCount = 0;
    let newMedicinesCreated = 0;
    const processedItems: any[] = [];

    await db.$transaction(async (tx) => {
      for (const item of items) {
        let targetMedicineId = item.matchedMedicineId;

        // If unmatched or marked as new medicine, create in Medicine table
        if (!targetMedicineId || item.isNewMedicine) {
          const newMed = await tx.medicine.create({
            data: {
              brandName: item.productName || "New Medicine",
              manufacturer: item.manufacturer || "Generic Pharma",
              dosageForm: item.dosageForm || "tablet",
              packSize: item.packSize ? Number(item.packSize) : 10,
              mrp: Number(item.mrp) || 100,
              ceilingPrice: item.ceilingPrice ? Number(item.ceilingPrice) : null,
              isScheduledPriceControlled: item.isScheduledPriceControlled || false,
              isGeneric: false,
              isJanAushadhi: false,
            },
          });
          targetMedicineId = newMed.id;
          newMedicinesCreated += 1;
        }

        const quantity = Number(item.quantity);
        const sellingPrice = Number(item.sellingPrice);
        const batchNo = item.batchNo.trim();
        const expiryDate = new Date(item.expiryDate);
        const key = { storeId, medicineId: targetMedicineId, batchNo };
        const row = await tx.inventory.upsert({
          where: { storeId_medicineId_batchNo: key },
          create: { ...key, quantity, sellingPrice, expiryDate },
          update: { quantity: { increment: quantity }, sellingPrice },
        });
        if (row.expiryDate.getTime() !== expiryDate.getTime()) throw new Error("Batch expiry mismatch");
        updatedCount++;
        processedItems.push({ name: item.productName, action: "RECEIVED", quantityAdded: quantity, totalStock: row.quantity });
      }
    });

    const summaryMessage = `${updatedCount} items updated, ${newMedicinesCreated} new medicines added`;

    return NextResponse.json({
      success: true,
      storeName: store.name,
      summary: {
        totalProcessed: items.length,
        updatedCount,
        newMedicinesCreated,
        message: summaryMessage,
      },
      details: processedItems,
    });
  } catch (error) {
    console.error("Bill confirm error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to confirm and update pharmacy stock" },
      { status: 500 }
    );
  }
}
