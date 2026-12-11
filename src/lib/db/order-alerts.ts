import { and, eq } from "drizzle-orm";
import { db } from "./index";
import { orders } from "./schema";
import { writeTransaction } from "./transaction";
import { recordOrderEvent } from "./order-events";

export async function markOrderAlertReviewed(id: number, expectedAlert: string, database: typeof db = db, actor = "Administración"): Promise<boolean> {
  return writeTransaction(async (tx) => {
    const updated = await tx.update(orders).set({ alert: null })
      .where(and(eq(orders.id, id), eq(orders.alert, expectedAlert))).returning({ id: orders.id });
    if (updated.length) await recordOrderEvent(tx, { orderId: id, type: "alert_reviewed", detail: `Alerta revisada: ${expectedAlert}`, actor });
    return updated.length > 0;
  }, database);
}
