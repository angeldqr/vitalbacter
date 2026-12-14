import { Ban, Check, CircleAlert, CircleX, Clock3, PackageCheck, TimerOff, Truck, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { statusLabels } from "@/lib/admin/presentation";
import type { OrderStatus } from "@/lib/contracts";

const states = {
  pending: { color: "bg-[#fff7dd] text-[#744800] border-[#e8d599]", icon: Clock3 },
  paid: { color: "bg-[#e8f5ed] text-[#18552f] border-[#b8d7c3]", icon: Check },
  declined: { color: "bg-[#fcecef] text-[#8a2345] border-[#e5b7c3]", icon: CircleX },
  error: { color: "bg-[#ffebe8] text-[#922b1e] border-[#e7b8b2]", icon: CircleAlert },
  voided: { color: "bg-[#fff0e4] text-[#85400f] border-[#e5c4a8]", icon: Ban },
  shipped: { color: "bg-[#e8f2fc] text-[#174f82] border-[#b3cde5]", icon: Truck },
  delivered: { color: "bg-[#e4f4f1] text-[#155f57] border-[#acd4cd]", icon: PackageCheck },
  expired: { color: "bg-[#f1f3f5] text-[#3f4a55] border-[#cfd6dd]", icon: TimerOff },
  cancelled: { color: "bg-[#edf0f3] text-[#455463] border-[#c7d0d8]", icon: X },
} satisfies Record<OrderStatus, { color: string; icon: typeof Check }>;

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { color, icon: Icon } = states[status];
  return <Badge variant="outline" className={`h-auto min-h-7 gap-1.5 px-2.5 py-1 text-xs ${color}`}>
    <Icon aria-hidden="true" />{statusLabels[status]}
  </Badge>;
}

export function PublicationBadge({ published, activeLabel = "Publicado", hiddenLabel = "Oculto" }: {
  published: boolean; activeLabel?: string; hiddenLabel?: string;
}) {
  return <Badge variant="outline" className={`h-auto min-h-7 gap-1.5 px-2.5 py-1 text-xs ${published ? "border-[#b8d7c3] bg-[#e8f5ed] text-[#18552f]" : "border-border bg-muted text-muted-foreground"}`}>
    {published ? <Check aria-hidden="true" /> : <X aria-hidden="true" />}{published ? activeLabel : hiddenLabel}
  </Badge>;
}
