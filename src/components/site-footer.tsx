import Link from "next/link";
import { Suspense } from "react";
import { getContacto } from "@/data/contacto";
import { FACEBOOK_URL, LEGAL_LINKS } from "@/data/site";

async function ContactoFooter() {
  const { whatsapp, contactText } = await getContacto();
  const wa = whatsapp("Hola, quiero información sobre Vital Bacter H2O.");
  if (!wa && !contactText) return null;
  return (
    <>
      {contactText && <p className="mt-4 max-w-[36ch] text-plata/85">{contactText}</p>}
      {wa && (
        <p className="mt-4">
          <a href={wa} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4 hover:text-sol">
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
  { href: "/carrito", label: "Carrito" },
  { href: "/plata-coloidal", label: "Sobre la plata coloidal y sus fuentes" },
];

const enlace = "inline-block py-1 text-plata/90 underline-offset-4 hover:text-sol hover:underline";

export function SiteFooter() {
  return (
    <footer className="sobre-oscuro mt-24 bg-noche pb-28 pt-14 text-plata">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <p className="font-display text-3xl text-sol">
            Vital Bacter H<sub className="text-[0.6em]">2</sub>O
          </p>
          <p className="mt-3 max-w-[36ch] text-plata/85">
            Agua iónicamente fortalecida con plata coloidal. Hecha en Barranquilla, con envíos a toda Colombia.
          </p>
          <Suspense fallback={null}>
            <ContactoFooter />
          </Suspense>
          {FACEBOOK_URL && (
            <p className="mt-4">
              <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4 hover:text-sol">
                Síganos en Facebook
                <span className="sr-only"> (se abre en una pestaña nueva)</span>
              </a>
            </p>
          )}
        </div>

        <nav aria-label="Información legal y de la empresa">
          <p className="font-display text-xl text-plata">La empresa</p>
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

        <nav aria-label="Tienda">
          <p className="font-display text-xl text-plata">Tienda</p>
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

      <div className="mx-auto mt-12 max-w-6xl border-t border-plata/20 px-5 pt-6 text-base text-plata/80">
        <p className="max-w-[70ch]">
          Producto de uso externo. No reemplaza la consulta médica. Manténgase fuera del alcance de los niños.
        </p>
        <p className="mt-2">Vital Bacter · Barranquilla, Colombia</p>
      </div>
    </footer>
  );
}
