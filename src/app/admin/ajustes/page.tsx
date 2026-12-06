import { requireAdmin } from "@/lib/admin/session";
import { db } from "@/lib/db";
import { settings } from "@/lib/db/schema";
import { saveSettings } from "@/lib/actions/admin";
import { ActionForm } from "@/components/admin/action-form";

export default async function SettingsPage() {
  await requireAdmin();
  const rows = await db.select().from(settings);
  const values = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  return <><h1>Ajustes de contacto</h1><p>Estos datos son públicos. Las claves de pago y avisos se configuran solo en el servidor.</p>
    <ActionForm action={saveSettings} label="Guardar ajustes">
      <label>WhatsApp de atención<input type="tel" name="whatsapp" maxLength={12} defaultValue={values.whatsapp ?? process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? ""} />
        <small>Celular de 10 dígitos, con prefijo 57 opcional. Vacío para ocultarlo.</small></label>
      <label>Texto de contacto<textarea name="contactText" maxLength={1000} defaultValue={values.contactText ?? ""} /></label>
    </ActionForm>
  </>;
}
