import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin/session";
import { LoginForm } from "@/components/admin/login-form";
import { LockKeyhole } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function LoginPage() {
  if (await getAdminSession()) redirect("/admin");
  return <div className="mx-auto flex min-h-[65dvh] w-full max-w-md flex-col justify-center py-4">
    <Card className="gap-6 py-7">
      <CardHeader className="gap-3 px-6 sm:px-8">
        <div className="mb-1 flex size-11 items-center justify-center rounded-lg bg-secondary text-lago"><LockKeyhole className="size-5" aria-hidden="true" /></div>
        <CardTitle><h1 className="font-heading tracking-tight font-semibold text-3xl text-marino">Entrar al panel</h1></CardTitle>
        <CardDescription className="text-base">Acceso exclusivo para administración.</CardDescription>
      </CardHeader>
      <CardContent className="px-6 sm:px-8"><LoginForm /></CardContent>
    </Card>
    <p className="mt-5 text-center text-sm text-muted-foreground">Usa la cuenta creada para administrar tu tienda.</p>
  </div>;
}
