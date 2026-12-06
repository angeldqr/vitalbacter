import { reviewOrderAlert } from "@/lib/actions/admin";
import { ActionForm } from "./action-form";
import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function OrderAlert({ id, alert, reference }: { id: number; alert: string | null; reference?: string }) {
  if (!alert) return null;
  return <Alert className="border-destructive/30 bg-destructive/5 p-4 [&>svg]:text-destructive" aria-label="Pedido requiere revisión">
    <TriangleAlert className="size-5" aria-hidden="true" />
    <AlertTitle className="text-base text-destructive">Requiere revisión</AlertTitle>
    <AlertDescription className="min-w-0 space-y-3">
      {reference && <Link href={`/admin/pedidos/${id}`} className="block break-all font-medium text-foreground">{reference}</Link>}
      <p className="whitespace-pre-line text-foreground">{alert}</p>
      <ActionForm action={reviewOrderAlert} label="Marcar como revisada" variant="outline" compact>
        <input type="hidden" name="id" value={id} /><input type="hidden" name="alert" value={alert} />
      </ActionForm>
    </AlertDescription>
  </Alert>;
}
