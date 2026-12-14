"use client";

import { createAuthClient } from "better-auth/react";
import { useState } from "react";
import { ChevronDown, LogOut, Settings, Store, UserRound } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const client = createAuthClient();
export function LogoutButton() {
  const [pending, setPending] = useState(false);
  async function logout() {
    setPending(true);
    try {
      const result = await client.signOut();
      if (result.error) toast.error("No se pudo cerrar sesión. Intenta otra vez.");
      else {
        toast.success("Sesión cerrada.");
        // La navegación completa descarta las vistas privadas conservadas en memoria.
        window.location.replace(new URL("/admin/login", window.location.origin).href);
      }
    } catch { toast.error("No se pudo cerrar sesión. Revisa la conexión."); }
    finally { setPending(false); }
  }
  return <DropdownMenu>
    <DropdownMenuTrigger asChild><Button variant="ghost" disabled={pending} className="min-h-11 gap-2" aria-label="Opciones de la cuenta">
      <UserRound className="size-5" aria-hidden="true" /><span className="hidden sm:inline">{pending ? "Cerrando…" : "Mi cuenta"}</span><ChevronDown aria-hidden="true" />
    </Button></DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-56">
      <DropdownMenuLabel>Administración de la tienda</DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuItem asChild className="min-h-11"><Link href="/admin/cuenta"><Settings aria-hidden="true" />Ajustes de la cuenta</Link></DropdownMenuItem>
        <DropdownMenuItem asChild className="min-h-11"><Link href="/"><Store aria-hidden="true" />Ver tienda</Link></DropdownMenuItem>
        <DropdownMenuItem onSelect={() => { void logout(); }} disabled={pending} className="min-h-11">
          <LogOut aria-hidden="true" />Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuGroup>
    </DropdownMenuContent>
  </DropdownMenu>;
}
