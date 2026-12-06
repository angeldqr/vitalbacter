import { connection } from "next/server";
import { getPublicSettings } from "@/lib/data/settings";
import { whatsappUrl } from "@/data/site";

/**
 * Contacto editable desde el panel. connection() evita que el prerender de build guarde valores vacíos;
 * debe llamarse desde un componente que esté dentro de <Suspense>.
 */
export async function getContacto() {
  await connection();
  const s = await getPublicSettings();
  // Si la configuración solo trae 10 dígitos (celular colombiano), se agrega el prefijo 57.
  const digits = s.whatsapp.replace(/\D/g, "");
  const whatsapp = digits.length === 10 ? `57${digits}` : digits;
  return {
    contactText: s.contactText,
    whatsapp: (text?: string) => (whatsapp ? whatsappUrl(whatsapp, text) : null),
  };
}
