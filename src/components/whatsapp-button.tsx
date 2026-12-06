import { MessageCircle } from "lucide-react";
import { getContacto } from "@/data/contacto";

/** Botón flotante. El número sale del panel (o de NEXT_PUBLIC_WHATSAPP_NUMBER); sin número no se muestra. Va dentro de <Suspense>. */
export async function WhatsAppButton() {
  const href = (await getContacto()).whatsapp("Hola, quiero información sobre Vital Bacter H2O.");
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp (se abre en una pestaña nueva)"
      className="fixed right-4 bottom-4 z-40 grid size-14 place-items-center rounded-full bg-[#0f7a3d] text-blanco ring-4 ring-blanco/70 hover:bg-[#0b6330]"
    >
      <MessageCircle aria-hidden="true" className="size-7" />
    </a>
  );
}
