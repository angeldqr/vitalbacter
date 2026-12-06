import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import "./admin.css";

export const metadata: Metadata = { title: "Administración | Vital Bacter", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-shell">
    <header className="admin-header">
      <Link href="/admin" className="admin-brand">Vital Bacter <span>Administración</span></Link>
      <nav aria-label="Administración">
        <Link href="/admin">Pedidos</Link><Link href="/admin/productos">Productos</Link>
        <Link href="/admin/resenas">Reseñas</Link><Link href="/admin/envios">Envíos</Link>
        <Link href="/admin/ajustes">Ajustes</Link>
      </nav>
    </header>
    <main id="admin-contenido"><Suspense fallback={<p role="status">Cargando panel…</p>}>{children}</Suspense></main>
    <footer className="admin-footer"><Link href="/">Ver tienda</Link></footer>
  </div>;
}
