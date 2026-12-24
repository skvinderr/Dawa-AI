import type { Prisma } from "@prisma/client";

export const activeStatuses = ["HOLD_REQUESTED", "CONFIRMED", "READY"];

export function canTransition(from: string, to: string) {
  const index = activeStatuses.indexOf(from);
  return index >= 0 && (to === "CANCELLED" || to === [...activeStatuses, "COMPLETED"][index + 1]);
}

export async function restoreBatches(tx: Prisma.TransactionClient, storeId: string,
  items: { inventoryId: string | null; medicineId: string; quantity: number }[]) {
  for (const item of items) {
    const where = { storeId, medicineId: item.medicineId };
    const ids = item.inventoryId ? [item.inventoryId] :
      (await tx.inventory.findMany({ where, select: { id: true }, take: 2 })).map(row => row.id);
    if (ids.length !== 1) throw new Error("Legacy reservation needs batch reconciliation");
    await tx.inventory.update({
      where: { ...where, id: ids[0] }, data: { quantity: { increment: item.quantity } },
    });
  }
}
