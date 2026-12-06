import { sql } from "drizzle-orm";
import { db } from "./index";
import { withWriteLock } from "./write-lock";

export type WriteTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export function writeTransaction<T>(work: (tx: WriteTransaction) => Promise<T>, database: typeof db = db): Promise<T> {
  return withWriteLock(() => database.transaction(async (tx) => {
    await tx.run(sql`PRAGMA busy_timeout=5000`);
    return work(tx);
  }));
}
