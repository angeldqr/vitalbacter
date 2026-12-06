import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { Store } from "lucide-react";
import { AdminBrand, AdminHeader } from "@/components/admin/admin-header";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Administración | Vital Bacter", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-dvh flex-col bg-background font-sans text-foreground">
    <a href="#admin-contenido" className="sr-only z-50 rounded-md bg-primary p-3 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Saltar al contenido</a>
    <Suspense fallback={<div className="border-b border-border bg-card"><div className="mx-auto flex min-h-20 max-w-7xl items-center px-4 sm:px-8"><AdminBrand /></div></div>}>
      <AdminHeader />
    </Suspense>
    <main id="admin-contenido" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8 sm:py-10">
      <Suspense fallback={<div role="status" className="space-y-5"><span className="sr-only">Cargando panel…</span><Skeleton className="h-10 w-48" /><Skeleton className="h-72 w-full" /></div>}>{children}</Suspense>
    </main>
    <footer className="border-t border-border"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-sm text-muted-foreground sm:px-8">
      <p>Vital Bacter · Panel de administración</p><Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-md text-agua-profundo underline-offset-4 hover:underline"><Store className="size-4" aria-hidden="true" />Ver tienda</Link>
    </div></footer>
  </div>;
}
