import { cacheTag } from "next/cache";
import { db } from "@/lib/db";
import { settings } from "@/lib/db/schema";

export async function getPublicSettings() {
  "use cache";
  cacheTag("settings");
  const rows = await db.select().from(settings);
  const values = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  const phone = (values.whatsapp ?? process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
  return {
    whatsapp: phone.length === 10 ? `57${phone}` : phone,
    contactText: values.contactText ?? "",
  };
}
