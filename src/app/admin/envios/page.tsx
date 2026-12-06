import { asc } from "drizzle-orm";
import { requireAdmin } from "@/lib/admin/session";
import { db } from "@/lib/db";
import { shipmentProofs } from "@/lib/db/schema";
import Image from "next/image";
import { Truck } from "lucide-react";
import { PageHeading } from "@/components/admin/page-heading";
import { ShipmentEditor } from "@/components/admin/record-editor";
import { PublicationBadge } from "@/components/admin/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function ShipmentsPage() {
  await requireAdmin();
  const rows = await db.select().from(shipmentProofs).orderBy(asc(shipmentProofs.sort), asc(shipmentProofs.id));
  return <>
    <PageHeading title="Comprobantes de envío" description="Muestra tus entregas sin exponer los datos de los clientes." action={<ShipmentEditor />} />
    <Card className="gap-0"><CardHeader className="pb-5"><CardTitle><h2 className="text-lg">Envíos publicados</h2></CardTitle><CardDescription>Gestiona las imágenes, los textos y su orden en la tienda.</CardDescription></CardHeader>
      <CardContent className="px-0">
        {rows.length ? <Table className="min-w-[40rem]"><TableHeader><TableRow className="bg-muted/50">
          <TableHead className="pl-4 sm:pl-6">Comprobante</TableHead><TableHead>Publicación</TableHead><TableHead>Orden</TableHead><TableHead className="pr-4 text-right sm:pr-6"><span className="sr-only">Acciones</span></TableHead>
        </TableRow></TableHeader><TableBody>{rows.map((shipment) => <TableRow key={shipment.id}>
          <TableCell className="py-4 pl-4 sm:pl-6"><div className="flex items-center gap-3"><Image src={shipment.imagePath} alt="" width={64} height={64} className="size-16 shrink-0 rounded-lg border border-border bg-muted object-contain" unoptimized />
            <div className="max-w-sm whitespace-normal"><p className="font-medium">{shipment.city || "Envío"}</p><p className="mt-1 line-clamp-2 text-muted-foreground">{shipment.caption || "Sin descripción"}</p></div>
          </div></TableCell>
          <TableCell><PublicationBadge published={shipment.published} /></TableCell><TableCell className="tabular-nums text-muted-foreground">{shipment.sort}</TableCell>
          <TableCell className="pr-4 text-right sm:pr-6"><ShipmentEditor shipment={shipment} /></TableCell>
        </TableRow>)}</TableBody></Table> : <div className="flex flex-col items-center gap-3 px-6 py-12 text-center text-muted-foreground"><Truck className="size-8" aria-hidden="true" /><p>No hay comprobantes. Añade una imagen anonimizada de un envío.</p></div>}
      </CardContent>
    </Card>
    {rows.length > 0 && <p className="mt-3 text-sm text-muted-foreground sm:hidden">Desliza la tabla para ver todos los datos.</p>}
  </>;
}
