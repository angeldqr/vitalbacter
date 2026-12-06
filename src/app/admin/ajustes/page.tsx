import { requireAdmin } from "@/lib/admin/session";
import { db } from "@/lib/db";
import { settings } from "@/lib/db/schema";
import { saveSettings } from "@/lib/actions/admin";
import { ActionForm } from "@/components/admin/action-form";
import { PageHeading } from "@/components/admin/page-heading";
import { TextAreaField, TextField } from "@/components/admin/form-fields";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LockKeyhole } from "lucide-react";

export default async function SettingsPage() {
  await requireAdmin();
  const rows = await db.select().from(settings);
  const values = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  return <>
    <PageHeading title="Ajustes de contacto" description="Actualiza los canales de atención que aparecen en la tienda." />
    <Card className="max-w-3xl"><CardHeader className="border-b border-border"><CardTitle><h2 className="text-xl">Contacto público</h2></CardTitle><CardDescription>Estos datos serán visibles para los visitantes.</CardDescription></CardHeader>
      <CardContent><ActionForm action={saveSettings} label="Guardar ajustes">
        <TextField label="WhatsApp de atención" type="tel" name="whatsapp" maxLength={12} defaultValue={values.whatsapp ?? process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? ""}
          description="Celular de 10 dígitos, con prefijo 57 opcional. Vacío para ocultarlo." />
        <TextAreaField label="Texto de contacto" name="contactText" maxLength={1000} defaultValue={values.contactText ?? ""} description="Incluye solo información que quieras mostrar en la tienda." />
      </ActionForm></CardContent>
    </Card>
    <p className="mt-5 flex max-w-3xl items-start gap-2 text-sm text-muted-foreground"><LockKeyhole className="mt-0.5 size-4 shrink-0" aria-hidden="true" />Las claves de pago y avisos se configuran solo en el servidor.</p>
  </>;
}
