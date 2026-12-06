import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin/session";
import { LoginForm } from "@/components/admin/login-form";

export default async function LoginPage() {
  if (await getAdminSession()) redirect("/admin");
  return <><h1>Entrar al panel</h1><p>Acceso exclusivo para administración.</p><LoginForm /></>;
}
