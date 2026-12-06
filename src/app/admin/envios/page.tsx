import { asc } from "drizzle-orm";
import { requireAdmin } from "@/lib/admin/session";
import { db } from "@/lib/db";
import { shipmentProofs } from "@/lib/db/schema";
import { ShipmentForm } from "@/components/admin/proof-form";

export default async function ShipmentsPage() {
  await requireAdmin();
  const rows = await db.select().from(shipmentProofs).orderBy(asc(shipmentProofs.sort), asc(shipmentProofs.id));
  return <><h1>Comprobantes de envío</h1><p>Oculta nombres, direcciones, teléfonos y códigos de seguimiento antes de publicar una guía.</p>
    <details className="admin-panel"><summary>Crear comprobante</summary><ShipmentForm /></details>
    {!rows.length && <p>No hay comprobantes. Añade una imagen anonimizada de un envío.</p>}
    {rows.map((shipment) => <details className="admin-panel" key={shipment.id}>
      <summary>{shipment.city || "Envío"} · {shipment.published ? "Publicado" : "Oculto"} · Orden {shipment.sort}</summary>
      <ShipmentForm shipment={shipment} />
    </details>)}
  </>;
}
