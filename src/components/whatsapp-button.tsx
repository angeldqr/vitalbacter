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
      className="fixed bottom-4 right-4 z-40 grid size-14 place-items-center rounded-full bg-[#0f7a3d] text-blanco hover:bg-[#0b6330]"
    >
      <svg viewBox="0 0 32 32" className="size-8" fill="currentColor" aria-hidden="true">
        <path d="M16.04 4C9.4 4 4 9.38 4 16c0 2.12.56 4.19 1.62 6.01L4 28l6.16-1.6A12 12 0 0 0 16.04 28C22.66 28 28 22.62 28 16S22.66 4 16.04 4Zm0 21.9a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.66.95.98-3.56-.24-.37A9.86 9.86 0 0 1 6.1 16c0-5.46 4.46-9.9 9.94-9.9S25.9 10.54 25.9 16s-4.4 9.9-9.86 9.9Zm5.43-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15s-.77.97-.94 1.17c-.17.2-.35.22-.65.07a8.1 8.1 0 0 1-2.4-1.48 9 9 0 0 1-1.66-2.07c-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
      </svg>
    </a>
  );
}
