import { asc } from "drizzle-orm";
import { requireAdmin } from "@/lib/admin/session";
import { db } from "@/lib/db";
import { reviews } from "@/lib/db/schema";
import Image from "next/image";
import { ImageOff, MessageSquareQuote } from "lucide-react";
import { PageHeading } from "@/components/admin/page-heading";
import { ReviewEditor } from "@/components/admin/record-editor";
import { PublicationBadge } from "@/components/admin/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function ReviewsPage() {
  await requireAdmin();
  const rows = await db.select().from(reviews).orderBy(asc(reviews.sort), asc(reviews.id));
  return <>
    <PageHeading title="Reseñas" description="Comentarios sobre compras, entregas y atención. Publica solo material autorizado y anonimizado." action={<ReviewEditor />} />
    <Card className="gap-0"><CardHeader className="pb-5"><CardTitle><h2 className="text-lg">Comentarios de clientes</h2></CardTitle><CardDescription>Revisa el contenido, la publicación y el orden de cada reseña.</CardDescription></CardHeader>
      <CardContent className="px-0">
        {rows.length ? <Table className="min-w-[42rem]"><TableHeader><TableRow className="bg-muted/50">
          <TableHead className="pl-4 sm:pl-6">Reseña</TableHead><TableHead>Ciudad</TableHead><TableHead>Publicación</TableHead><TableHead>Orden</TableHead><TableHead className="pr-4 text-right sm:pr-6"><span className="sr-only">Acciones</span></TableHead>
        </TableRow></TableHeader><TableBody>{rows.map((review) => <TableRow key={review.id}>
          <TableCell className="py-4 pl-4 sm:pl-6"><div className="flex items-center gap-3"><div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
            {review.imagePath ? <Image src={review.imagePath} alt="" width={64} height={64} className="size-full object-contain" unoptimized /> : <ImageOff className="size-5 text-muted-foreground" aria-hidden="true" />}
          </div><div className="max-w-sm whitespace-normal"><p className="font-medium">{review.authorLabel}</p><p className="mt-1 line-clamp-2 text-muted-foreground">{review.text || "Reseña con imagen"}</p></div></div></TableCell>
          <TableCell className="text-muted-foreground">{review.city || "Sin indicar"}</TableCell>
          <TableCell><PublicationBadge published={review.published} activeLabel="Publicada" hiddenLabel="Oculta" /></TableCell>
          <TableCell className="tabular-nums text-muted-foreground">{review.sort}</TableCell>
          <TableCell className="pr-4 text-right sm:pr-6"><ReviewEditor review={review} /></TableCell>
        </TableRow>)}</TableBody></Table> : <div className="flex flex-col items-center gap-3 px-6 py-12 text-center text-muted-foreground"><MessageSquareQuote className="size-8" aria-hidden="true" /><p>No hay reseñas. Usa «Crear reseña» para añadir la primera.</p></div>}
      </CardContent>
    </Card>
    {rows.length > 0 && <p className="mt-3 text-sm text-muted-foreground sm:hidden">Desliza la tabla para ver todos los datos.</p>}
  </>;
}
