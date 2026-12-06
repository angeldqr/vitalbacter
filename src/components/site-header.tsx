"use client";

import Image from "next/image";
import { FacebookIcon } from "@/components/facebook-icon";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useRef, useState } from "react";
import { reconcile, type CatalogItem } from "@/components/cart/cart-rows";
import { cartCount, useCartLines } from "@/components/cart/cart-store";
import { MiniCart } from "@/components/cart/mini-cart";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { FACEBOOK_URL, NAV_LINKS } from "@/data/site";

/** `products`: catálogo actual. Con él, el contador ignora productos agotados o que ya no existen y se puede abrir el mini-carrito. */
export function SiteHeader({ products }: { products?: CatalogItem[] }) {
  const [menu, setMenu] = useState(false);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const lines = useCartLines();
  const total = products ? reconcile(lines, products).rows.reduce((n, r) => n + r.quantity, 0) : cartCount(lines);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-blanco/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-5 py-2">
        <Link href="/" className="shrink-0 rounded-md" aria-label="Vital Bacter H2O, ir al inicio">
          <Image src="/images/logo-vital-bacter.webp" alt="" width={533} height={445} priority className="h-14 w-auto md:h-16" />
        </Link>

        <nav aria-label="Principal" className="ml-auto hidden items-center lg:flex">
          {NAV_LINKS.map((l) => (
            <Button key={l.href} asChild variant="ghost" size="xl" className="px-3">
              <Link href={l.href}>{l.label}</Link>
            </Button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:ml-2">
          {FACEBOOK_URL && (
            <Button asChild variant="ghost" size="icon-xl" className="text-[#1877f2]">
              <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="Vital Bacter en Facebook (se abre en una pestaña nueva)">
                <FacebookIcon className="size-6" />
              </a>
            </Button>
          )}
          <MiniCart products={products} total={total} />

          <Sheet open={menu} onOpenChange={setMenu}>
            <SheetTrigger asChild>
              <Button ref={menuTrigger} variant="ghost" size="xl" className="px-3 lg:hidden">
                <Menu aria-hidden="true" />
                Menú
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              showCloseButton={false}
              // El botón está en el encabezado fijo: devolverle el foco sin preventScroll hace saltar la página.
              onCloseAutoFocus={(e) => {
                e.preventDefault();
                menuTrigger.current?.focus({ preventScroll: true });
              }}
              className="w-[min(20rem,85vw)] gap-0 bg-blanco"
            >
              <SheetHeader className="flex-row items-center justify-between border-b border-border py-2 pr-2 pl-5">
                <SheetTitle className="font-heading tracking-tight font-semibold text-2xl text-marino">Menú</SheetTitle>
                <SheetClose asChild>
                  <Button variant="ghost" size="icon-xl" aria-label="Cerrar el menú">
                    <X aria-hidden="true" />
                  </Button>
                </SheetClose>
              </SheetHeader>
              <SheetDescription className="sr-only">Secciones del sitio</SheetDescription>
              <nav aria-label="Principal">
                <ul className="p-3">
                  {NAV_LINKS.map((l) => (
                    <li key={l.href}>
                      <SheetClose asChild>
                        <Link href={l.href} className="block rounded-md px-3 py-3 text-lg font-semibold text-marino hover:bg-escarcha">
                          {l.label}
                        </Link>
                      </SheetClose>
                    </li>
                  ))}
                </ul>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
