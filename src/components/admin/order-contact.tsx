"use client";

import { useRouter } from "next/navigation";
import { ClipboardCopy, Mail, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import type { OrderStatus } from "@/lib/contracts";
import { logOrderContact } from "@/lib/actions/admin";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  id: number; reference: string; status: OrderStatus; total: string; trackingNumber: string | null;
  firstName: string; lastName: string; idNumber: string; phone: string; email: string;
  address: string; city: string; department: string; notes: string | null;
};

const ENVIO = "El valor del envío lo pagas contra entrega a InterRapidísimo, al recibir el paquete.";

function templates(p: Props) {
  const list: { topic: string; label: string; text: string }[] = [];
  if (["paid", "shipped", "delivered"].includes(p.status)) list.push({
    topic: "confirmación del pedido", label: "Confirmar pedido y dirección",
    text: `Hola, ${p.firstName}. Te escribe Mario, de Vital Bacter. Recibimos el pago de tu pedido ${p.reference} por ${p.total}. Lo enviaremos a ${p.address}, ${p.city} (${p.department}). ¿Nos confirmas que la dirección es correcta? ${ENVIO}`,
  });
  if (p.trackingNumber) list.push({
    topic: "aviso de despacho", label: "Avisar despacho con la guía",
    text: `Hola, ${p.firstName}. Tu pedido ${p.reference} ya salió por InterRapidísimo. Número de guía: ${p.trackingNumber}. Llega entre 3 y 5 días hábiles. ${ENVIO} Al recibirlo, revisa que el frasco tenga el sello intacto.`,
  });
  if (["shipped", "delivered"].includes(p.status)) list.push({
    topic: "seguimiento de la entrega", label: "Preguntar si lo recibió",
    text: `Hola, ${p.firstName}. ¿Recibiste bien tu pedido ${p.reference} de Vital Bacter? Cualquier duda sobre el uso del producto, estamos atentos.`,
  });
  if (p.status === "pending") list.push({
    topic: "pago pendiente", label: "Ayudar con el pago pendiente",
    text: `Hola, ${p.firstName}. Te escribe Mario, de Vital Bacter. Vimos que tu pedido ${p.reference} quedó sin pagar. ¿Tuviste algún problema con el pago? Con gusto te ayudamos.`,
  });
  list.push({ topic: "mensaje libre", label: "Escribir un mensaje libre", text: "" });
  return list;
}

export function OrderContact(props: Props) {
  const router = useRouter();
  const valid = /^3\d{9}$/.test(props.phone);
  function log(channel: "whatsapp" | "call" | "email", topic: string) {
    void logOrderContact(props.id, channel, topic).then((result) => {
      if (result.ok) router.refresh();
    }).catch(() => {});
  }
  async function copyGuideData() {
    const text = [
      `Destinatario: ${props.firstName} ${props.lastName}`, `Cédula: ${props.idNumber}`, `Celular: ${props.phone}`,
      `Dirección: ${props.address}`, `Municipio: ${props.city}, ${props.department}`,
      props.notes ? `Notas: ${props.notes}` : "", "Envío: pago contra entrega (lo paga el destinatario)",
    ].filter(Boolean).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Datos copiados. Pégalos al crear la guía en InterRapidísimo.");
    } catch {
      toast.error("No se pudieron copiar. Selecciona los datos manualmente.");
    }
  }
  return <Card>
    <CardHeader><CardTitle><h2 className="flex items-center gap-2 text-xl"><MessageCircle className="size-5 text-lago" aria-hidden="true" />Contactar al comprador</h2></CardTitle>
      <CardDescription>Los mensajes se abren listos para enviar y el contacto queda en el historial.</CardDescription></CardHeader>
    <CardContent className="space-y-5">
      {valid ? <div className="grid gap-2">
        {templates(props).map((template) => <Button key={template.topic} asChild variant="outline" className="min-h-11 justify-start whitespace-normal text-left">
          <a href={`https://wa.me/57${props.phone}${template.text ? `?text=${encodeURIComponent(template.text)}` : ""}`} target="_blank" rel="noopener noreferrer"
            onClick={() => log("whatsapp", template.topic)}>
            <MessageCircle aria-hidden="true" />{template.label}<span className="sr-only"> por WhatsApp (se abre en otra pestaña)</span>
          </a>
        </Button>)}
      </div> : <p className="text-sm text-muted-foreground">El celular registrado no es válido para WhatsApp.</p>}
      <div className="flex flex-wrap gap-2 border-t border-border pt-5">
        {valid && <Button asChild variant="outline" className="min-h-11"><a href={`tel:+57${props.phone}`} onClick={() => log("call", "llamada al comprador")}>
          <Phone aria-hidden="true" />Llamar
        </a></Button>}
        <Button asChild variant="outline" className="min-h-11"><a href={`mailto:${props.email}?subject=${encodeURIComponent(`Tu pedido ${props.reference} | Vital Bacter`)}`}
          onClick={() => log("email", "correo al comprador")}>
          <Mail aria-hidden="true" />Enviar correo
        </a></Button>
        <Button type="button" variant="outline" className="min-h-11" onClick={copyGuideData}>
          <ClipboardCopy aria-hidden="true" />Copiar datos para la guía
        </Button>
      </div>
    </CardContent>
  </Card>;
}
