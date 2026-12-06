"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cartCount, useCartLines } from "@/components/cart/cart-store";
import { NAV_LINKS } from "@/data/site";

/** `stock`: existencias por producto. Con él, el contador ignora productos agotados o que ya no existen. */
export function SiteHeader({ stock }: { stock?: Record<number, number> }) {
  const [abierto, setAbierto] = useState(false);
  const botonMenu = useRef<HTMLButtonElement>(null);
  const lines = useCartLines();
  const total = stock
    ? cartCount(lines.map((l) => ({ ...l, quantity: Math.min(l.quantity, stock[l.productId] ?? 0) })))
    : cartCount(lines);

  useEffect(() => {
    if (!abierto) return;
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAbierto(false);
      botonMenu.current?.focus(); // el menú se desmonta: el foco vuelve al botón que lo abrió
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [abierto]);

  return (
    <header className="sticky top-0 z-40 border-b border-tinta/15 bg-blanco">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-2">
        <Link href="/" className="shrink-0" aria-label="Vital Bacter H2O, ir al inicio">
          <Image src="/images/logo-vital-bacter.jpg" alt="" width={550} height={460} priority className="h-12 w-auto" />
        </Link>

        <nav aria-label="Principal" className="ml-auto hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="rounded px-3 py-2 font-semibold text-tinta hover:bg-bruma">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-2">
          <Link
            href="/carrito"
            className="relative inline-flex min-h-12 min-w-12 items-center justify-center rounded-md px-3 text-tinta hover:bg-bruma"
            aria-label={`Carrito: ${total} ${total === 1 ? "producto" : "productos"}`}
          >
            <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M5 8h14l-1.2 11.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8Z" strokeLinejoin="round" />
              <path d="M9 10V7a3 3 0 0 1 6 0v3" strokeLinecap="round" />
            </svg>
            {total > 0 && (
              <span
                aria-hidden="true"
                className="absolute right-0.5 top-0.5 grid min-w-6 place-items-center rounded-full bg-sol px-1.5 text-sm font-bold leading-6 text-tinta"
              >
                {total}
              </span>
            )}
          </Link>

          <button
            ref={botonMenu}
            type="button"
            className="inline-flex min-h-12 items-center gap-2 rounded-md px-3 font-semibold text-tinta hover:bg-bruma lg:hidden"
            aria-expanded={abierto}
            aria-controls="menu-movil"
            onClick={() => setAbierto((v) => !v)}
          >
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {abierto ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
            Menú
          </button>
        </div>
      </div>

      {abierto && (
        <nav id="menu-movil" aria-label="Principal" className="border-t border-tinta/15 bg-blanco lg:hidden">
          <ul className="mx-auto max-w-6xl px-3 py-2">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setAbierto(false)}
                  className="block rounded px-2 py-3 text-lg font-semibold text-tinta hover:bg-bruma"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
