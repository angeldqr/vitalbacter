"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Package, Settings, ShoppingCart, Truck, MessageSquareQuote, Store, UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { LogoutButton } from "./logout-button";

const navigation = [
  { href: "/admin", label: "Pedidos", icon: ShoppingCart },
  { href: "/admin/productos", label: "Productos", icon: Package },
  { href: "/admin/resenas", label: "Reseñas", icon: MessageSquareQuote },
  { href: "/admin/envios", label: "Envíos", icon: Truck },
  { href: "/admin/ajustes", label: "Ajustes", icon: Settings },
  { href: "/admin/cuenta", label: "Mi cuenta", icon: UserRound },
];

export function AdminBrand() {
  return <Link href="/admin" className="flex shrink-0 items-center gap-2.5 rounded-md" aria-label="Vital Bacter, administración">
    <Image src="/images/logo-vital-bacter.webp" alt="" width={533} height={445} className="h-10 w-auto" />
    <span className="leading-tight"><span className="block font-heading tracking-tight font-semibold text-lg text-marino">Vital Bacter</span>
      <span className="block text-xs text-muted-foreground">Administración</span></span>
  </Link>;
}

export function AdminHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const login = pathname === "/admin/login";
  const active = (href: string) => href === "/admin"
    ? pathname === href || pathname.startsWith("/admin/pedidos/")
    : pathname === href || pathname.startsWith(`${href}/`);
  return <header className="sticky top-0 z-30 border-b border-border bg-card">
    <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
      <AdminBrand />
      {!login && <>
        <nav className="hidden self-stretch lg:flex" aria-label="Administración">
          {navigation.map(({ href, label, icon: Icon }) => <Link key={href} href={href} aria-current={active(href) ? "page" : undefined}
            className={`flex items-center gap-2 border-b-2 px-3 text-sm font-medium ${active(href) ? "border-lago text-lago" : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
            <Icon className="size-4" aria-hidden="true" />{label}
          </Link>)}
        </nav>
        <div className="flex items-center gap-1">
          <LogoutButton />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild><Button variant="outline" size="icon" className="size-11 lg:hidden" aria-label="Abrir navegación">
              <Menu className="size-5" aria-hidden="true" />
            </Button></SheetTrigger>
            <SheetContent side="left" showCloseButton={false} className="w-[min(85vw,22rem)]">
              <SheetHeader className="border-b border-border p-6 pr-14">
                <SheetTitle className="text-xl">Administración</SheetTitle>
                <SheetDescription>Gestiona tu tienda Vital Bacter.</SheetDescription>
              </SheetHeader>
              <SheetClose asChild><Button variant="ghost" size="icon" className="absolute right-3 top-4 size-11" aria-label="Cerrar navegación"><X aria-hidden="true" /></Button></SheetClose>
              <nav className="grid gap-1 px-3" aria-label="Administración móvil">
                {navigation.map(({ href, label, icon: Icon }) => <Link key={href} href={href} onClick={() => setOpen(false)}
                  aria-current={active(href) ? "page" : undefined}
                  className={`flex min-h-12 items-center gap-3 rounded-lg border-l-2 px-4 text-base font-medium ${active(href) ? "border-lago bg-secondary text-lago" : "border-transparent text-foreground hover:bg-muted"}`}>
                  <Icon className="size-5" aria-hidden="true" />{label}
                </Link>)}
              </nav>
              <div className="mt-auto border-t border-border p-4"><Button variant="outline" asChild className="min-h-11 w-full">
                <Link href="/"><Store aria-hidden="true" />Ver tienda</Link>
              </Button></div>
            </SheetContent>
          </Sheet>
        </div>
      </>}
    </div>
  </header>;
}
