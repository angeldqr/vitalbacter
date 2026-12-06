import { and, eq } from "drizzle-orm";
import { db } from "./index";
import { orders } from "./schema";
import { writeTransaction } from "./transaction";

export async function markOrderAlertReviewed(id: number, expectedAlert: string, database: typeof db = db): Promise<boolean> {
  return writeTransaction(async (tx) => {
    const updated = await tx.update(orders).set({ alert: null })
      .where(and(eq(orders.id, id), eq(orders.alert, expectedAlert))).returning({ id: orders.id });
    return updated.length > 0;
  }, database);
}
