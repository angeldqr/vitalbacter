import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as appSchema from "./schema";
import * as authSchema from "./auth-schema";

const client = createClient({ url: `file:${process.env.DATABASE_PATH ?? "data/vitalbacter.db"}`, timeout: 5000 });

export const db = drizzle(client, { schema: { ...appSchema, ...authSchema } });
