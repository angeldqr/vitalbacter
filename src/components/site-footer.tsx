import Link from "next/link";
import { MapPin, MessageCircle, Scale, Store, Truck } from "lucide-react";
import { Suspense } from "react";
import { Separator } from "@/components/ui/separator";
import { getContacto } from "@/data/contacto";
import { FacebookIcon } from "@/components/facebook-icon";
import { FACEBOOK_URL, LEGAL_LINKS } from "@/data/site";

const enlace = "inline-flex items-center gap-2 py-1 text-niebla/90 underline-offset-4 hover:text-sol hover:underline";
const titulo = "flex items-center gap-2 font-heading text-xl text-niebla";

async function ContactoFooter() {
  const { whatsapp, contactText } = await getContacto();
  const wa = whatsapp("Hola, quiero información sobre Vital Bacter H2O.");
  if (!wa && !contactText) return null;
  return (
    <>
      {contactText && <p className="mt-4 max-w-[36ch] text-niebla/85">{contactText}</p>}
      {wa && (
        <p className="mt-3">
          <a href={wa} target="_blank" rel="noopener noreferrer" className={`${enlace} font-semibold`}>
            <MessageCircle aria-hidden="true" className="size-5" />
            Escríbanos por WhatsApp
            <span className="sr-only"> (se abre en una pestaña nueva)</span>
          </a>
        </p>
      )}
    </>
  );
}

const TIENDA = [
  { href: "/#productos", label: "Productos" },
  { href: "/#como-comprar", label: "Cómo comprar" },
  { href: "/carrito", label: "Carrito" },
  { href: "/plata-coloidal", label: "Sobre la plata coloidal y sus fuentes" },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-abismo pt-14 pb-28 text-niebla [&_:focus-visible]:outline-sol">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <p className="font-heading tracking-tight font-semibold text-3xl text-sol">
            Vital Bacter H<sub className="text-[0.6em]">2</sub>O
          </p>
          <p className="mt-3 max-w-[36ch] text-niebla/85">Agua iónicamente fortalecida con plata coloidal.</p>
          <ul className="mt-4 space-y-1 text-niebla/85">
            <li className="flex items-center gap-2">
              <MapPin aria-hidden="true" className="size-5 shrink-0 text-sol" />
              Hecha en Barranquilla
            </li>
            <li className="flex items-center gap-2">
              <Truck aria-hidden="true" className="size-5 shrink-0 text-sol" />
              Envíos a toda Colombia
            </li>
          </ul>
          <Suspense fallback={null}>
            <ContactoFooter />
          </Suspense>
          {FACEBOOK_URL && (
            <p>
              <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className={`${enlace} font-semibold`}>
                <FacebookIcon className="size-5" />
                Síganos en Facebook
                <span className="sr-only"> (se abre en una pestaña nueva)</span>
              </a>
            </p>
          )}
        </div>

        <nav aria-labelledby="pie-empresa">
          <p id="pie-empresa" className={titulo}>
            <Scale aria-hidden="true" className="size-5 text-sol" />
            La empresa
          </p>
          <ul className="mt-3 space-y-1">
            {LEGAL_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={enlace}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="pie-tienda">
          <p id="pie-tienda" className={titulo}>
            <Store aria-hidden="true" className="size-5 text-sol" />
            Tienda
          </p>
          <ul className="mt-3 space-y-1">
            {TIENDA.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={enlace}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="mx-auto mt-12 max-w-6xl px-5">
        <Separator className="bg-niebla/20" />
        <p className="mt-6 max-w-[70ch] text-base text-niebla/80">
          Producto de uso externo. No reemplaza la consulta médica. Manténgase fuera del alcance de los niños.
        </p>
        <p className="mt-2 text-base text-niebla/80">Vital Bacter, Barranquilla, Colombia</p>
        <p className="mt-5 border-t border-niebla/15 pt-4 text-sm text-niebla/60">Sitio web desarrollado por Ángel Quintero</p>
      </div>
    </footer>
  );
}
