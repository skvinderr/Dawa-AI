import { db } from "../lib/db";
import { activeStatuses, restoreBatches } from "../lib/holds";

async function expire() {
  const cutoff = new Date();
  const due = { status: { in: activeStatuses }, holdExpiresAt: { lte: cutoff } };
  const orders = await db.order.findMany({ where: due, select: { id: true } });
  for (const { id } of orders) {
    try {
      await db.$transaction(async tx => {
        const claimed = await tx.order.updateMany({ where: { id, ...due }, data: { status: "CANCELLED" } });
        if (!claimed.count) return;
        const order = await tx.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
        await restoreBatches(tx, order.storeId, order.items);
      });
    } catch {
      console.error("Reservation needs reconciliation", id);
      process.exitCode = 1;
    }
  }
}
expire().catch(() => { process.exitCode = 1; }).finally(() => db.$disconnect());
