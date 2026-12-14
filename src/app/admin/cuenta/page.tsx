import { KeyRound, Mail, ShieldCheck, UserRound } from "lucide-react";
import { requireAdmin } from "@/lib/admin/session";
import { changePassword, updateAccountName } from "@/lib/actions/account";
import { ActionForm } from "@/components/admin/action-form";
import { PageHeading } from "@/components/admin/page-heading";
import { TextField } from "@/components/admin/form-fields";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/admin/presentation";

export default async function AccountPage() {
  const session = await requireAdmin();
  const user = session.user;
  return <>
    <PageHeading title="Mi cuenta" description="Tus datos de acceso y la configuración de seguridad del panel." />
    <div className="grid max-w-5xl gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="border-b border-border">
          <CardTitle><h2 className="flex items-center gap-2 text-xl"><UserRound aria-hidden="true" className="size-5 text-lago" />Datos de la cuenta</h2></CardTitle>
          <CardDescription>El correo es el usuario con el que entras al panel.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <p className="text-sm font-medium">Correo de acceso</p>
            <p className="mt-2 flex items-center gap-2 break-all rounded-lg border border-border bg-muted/40 px-3 py-2.5">
              <Mail aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />{user.email}
            </p>
          </div>
          <ActionForm action={updateAccountName} label="Guardar nombre">
            <TextField label="Nombre" name="name" required minLength={2} maxLength={80} autoComplete="name"
              defaultValue={user.name ?? ""} description="Aparece junto a tu correo en el panel. No se muestra en la tienda." />
          </ActionForm>
          <p className="border-t border-border pt-4 text-sm text-muted-foreground">Cuenta creada el {formatDate(user.createdAt)}.</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b border-border">
          <CardTitle><h2 className="flex items-center gap-2 text-xl"><KeyRound aria-hidden="true" className="size-5 text-lago" />Cambiar contraseña</h2></CardTitle>
          <CardDescription>Usa una contraseña distinta a la inicial y que no uses en otros sitios.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <ActionForm action={changePassword} label="Cambiar contraseña">
            <TextField label="Contraseña actual" name="currentPassword" type="password" required maxLength={128}
              autoComplete="current-password" />
            <TextField label="Contraseña nueva" name="newPassword" type="password" required minLength={12} maxLength={128}
              autoComplete="new-password" description="Mínimo 12 caracteres. Al guardarla se cierran las demás sesiones abiertas." />
            <TextField label="Repetir contraseña nueva" name="confirmPassword" type="password" required minLength={12} maxLength={128}
              autoComplete="new-password" />
          </ActionForm>
          <p className="flex items-start gap-2 border-t border-border pt-4 text-sm text-muted-foreground">
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            Si no recuerdas la contraseña actual, se restablece desde el servidor con el script de creación de usuarios.
          </p>
        </CardContent>
      </Card>
    </div>
  </>;
}
