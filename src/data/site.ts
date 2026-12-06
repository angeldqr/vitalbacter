// Constantes del sitio público. Los valores salen del entorno; nada personal va en el código.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
export const SITE_NAME = "Vital Bacter H2O";
export const FACEBOOK_URL = process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "";

/** Enlace a WhatsApp para un número ya normalizado (con prefijo 57). */
export function whatsappUrl(number: string, text?: string): string {
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export const PENDIENTE = "[por confirmar]";

/** Datos del comerciante para las páginas legales: se completan con el dueño. */
export const COMERCIANTE = {
  nombre: PENDIENTE,
  identificacion: PENDIENTE,
  direccion: PENDIENTE,
  correo: PENDIENTE,
  telefono: PENDIENTE,
  ciudad: "Barranquilla, Atlántico, Colombia",
};

export const NAV_LINKS = [
  { href: "/#que-es", label: "¿Qué es?" },
  { href: "/#modo-de-uso", label: "Modo de uso" },
  { href: "/#productos", label: "Productos" },
  { href: "/#resenas", label: "Compras y envíos" },
  { href: "/#preguntas", label: "Preguntas" },
] as const;

export const LEGAL_LINKS = [
  { href: "/legal/quienes-somos", label: "Quiénes somos" },
  { href: "/legal/contacto", label: "Contacto" },
  { href: "/legal/privacidad", label: "Privacidad y tratamiento de datos" },
  { href: "/legal/terminos", label: "Términos y condiciones" },
  { href: "/legal/envios-y-devoluciones", label: "Envíos y devoluciones" },
  { href: "/legal/pqrs", label: "PQRS" },
] as const;
