import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export async function getAdminSession() {
  // Solo el script local crea usuarios; no existe registro público ni cuentas de compradores.
  return auth.api.getSession({ headers: await headers(), query: { disableCookieCache: true } });
}

export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}
