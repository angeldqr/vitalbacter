import { reviewOrderAlert } from "@/lib/actions/admin";
import { ActionForm } from "./action-form";

export function OrderAlert({ id, alert }: { id: number; alert: string | null }) {
  if (!alert) return null;
  return <section className="admin-error admin-order-alert" aria-label="Pedido requiere revisión">
    <strong>Requiere revisión</strong>
    <p style={{ whiteSpace: "pre-line" }}>{alert}</p>
    <ActionForm action={reviewOrderAlert} label="Marcar como revisada">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="alert" value={alert} />
    </ActionForm>
  </section>;
}
