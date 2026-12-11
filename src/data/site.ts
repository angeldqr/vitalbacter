// Constantes del sitio público. Solo los datos legales del comerciante van en el código; el resto sale del entorno.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
export const SITE_NAME = "Vital Bacter H2O";
export const FACEBOOK_URL = process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "";

/** Enlace a WhatsApp para un número ya normalizado (con prefijo 57). */
export function whatsappUrl(number: string, text?: string): string {
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** Fecha desde la que rigen los textos legales publicados. */
export const VIGENCIA_LEGAL = "10 de diciembre de 2026";

/** Datos del comerciante que exigen la Ley 1480 de 2011 (art. 50) y la Ley 1581 de 2012: son públicos por ley. */
export const COMERCIANTE = {
  nombre: "Mario Quintero Bustillo",
  identificacion: "C.C. 72.213.992",
  direccion: "Calle 41B #5A-04",
  correo: "mquinterobustillo@gmail.com",
  telefono: "301 699 2027",
  telefonoEnlace: "+573016992027",
  ciudad: "Barranquilla, Atlántico, Colombia",
  horario: "Lunes a sábado, de 9:00 a. m. a 8:00 p. m.",
};

export const NAV_LINKS = [
  { href: "/#productos", label: "Productos" },
  { href: "/#resenas", label: "Opiniones" },
  { href: "/#modo-de-uso", label: "Modo de uso" },
  { href: "/#que-es", label: "¿Qué es?" },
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
