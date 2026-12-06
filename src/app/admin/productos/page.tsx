import Link from "next/link";
import Image from "next/image";
import { asc } from "drizzle-orm";
import { requireAdmin } from "@/lib/admin/session";
import { formatMoney } from "@/lib/admin/presentation";
import { db } from "@/lib/db";
import { products } from "@/lib/db/schema";
import { ImageOff, Pencil, Plus } from "lucide-react";
import { PageHeading } from "@/components/admin/page-heading";
import { PublicationBadge } from "@/components/admin/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function ProductsPage() {
  await requireAdmin();
  const rows = await db.select().from(products).orderBy(asc(products.sort), asc(products.id));
  return <>
    <PageHeading title="Productos" description="Gestiona tu catálogo, precios y existencias." action={<Button asChild className="min-h-11"><Link href="/admin/productos/nuevo"><Plus aria-hidden="true" />Crear producto</Link></Button>} />
    <Card className="gap-0">
      <CardHeader className="pb-5"><CardTitle><h2 className="text-lg">Catálogo</h2></CardTitle><CardDescription>{rows.length} {rows.length === 1 ? "producto" : "productos"}. Los inactivos no aparecen en la tienda.</CardDescription></CardHeader>
      <CardContent className="px-0">
        {rows.length ? <Table className="min-w-[44rem]"><TableHeader><TableRow className="bg-muted/50">
          <TableHead className="pl-4 sm:pl-6">Producto</TableHead><TableHead>Precio</TableHead><TableHead>Existencias</TableHead><TableHead>Estado</TableHead><TableHead>Orden</TableHead><TableHead className="pr-4 text-right sm:pr-6"><span className="sr-only">Acciones</span></TableHead>
        </TableRow></TableHeader><TableBody>{rows.map((product) => <TableRow key={product.id}>
          <TableCell className="py-4 pl-4 sm:pl-6"><div className="flex items-center gap-3">
            <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
              {product.imagePath ? <Image src={product.imagePath} alt="" width={56} height={56} className="size-full object-contain" unoptimized /> : <ImageOff className="size-5 text-muted-foreground" aria-hidden="true" />}
            </div>
            <div className="max-w-64 whitespace-normal"><Link href={`/admin/productos/${product.id}`} className="font-medium text-agua-profundo underline-offset-4 hover:underline">{product.name}</Link><p className="mt-1 text-xs text-muted-foreground">{product.slug}</p></div>
          </div></TableCell>
          <TableCell className="font-medium tabular-nums">{formatMoney(product.priceCop)}</TableCell>
          <TableCell>{product.stock === 0 ? <Badge variant="destructive" className="h-auto py-1">Agotado</Badge> : <span className="tabular-nums">{product.stock} unidades</span>}</TableCell>
          <TableCell><PublicationBadge published={product.active} activeLabel="Activo" hiddenLabel="Inactivo" /></TableCell>
          <TableCell className="tabular-nums text-muted-foreground">{product.sort}</TableCell>
          <TableCell className="pr-4 text-right sm:pr-6"><Button asChild variant="outline" className="min-h-11"><Link href={`/admin/productos/${product.id}`} aria-label={`Editar ${product.name}`}><Pencil aria-hidden="true" />Editar</Link></Button></TableCell>
        </TableRow>)}</TableBody></Table> : <p className="px-6 py-10 text-center text-base text-muted-foreground">Crea el primer producto para mostrarlo en la tienda.</p>}
      </CardContent>
    </Card>
    {rows.length > 0 && <p className="mt-3 text-sm text-muted-foreground sm:hidden">Desliza la tabla para ver todos los datos.</p>}
  </>;
}
