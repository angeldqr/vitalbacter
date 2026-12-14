"use server";

import { headers } from "next/headers";
import { APIError } from "better-auth/api";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/session";
import { auth } from "@/lib/auth";
import type { AdminResult } from "@/lib/admin/presentation";

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Escribe tu contraseña actual."),
  newPassword: z.string().min(12, "La contraseña nueva debe tener al menos 12 caracteres.").max(128),
  confirmPassword: z.string(),
}).refine((value) => value.newPassword === value.confirmPassword, {
  message: "La contraseña nueva y su confirmación no coinciden.", path: ["confirmPassword"],
}).refine((value) => value.newPassword !== value.currentPassword, {
  message: "La contraseña nueva debe ser diferente a la actual.", path: ["newPassword"],
});

const nameSchema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre.").max(80),
});

function failure(error: unknown, fallback: string): AdminResult {
  if (error instanceof z.ZodError) return { ok: false, message: error.issues[0]?.message ?? "Revisa los datos." };
  if (error instanceof APIError) {
    // Better Auth responde 400 cuando la contraseña actual no es válida.
    if (error.statusCode === 400) return { ok: false, message: "La contraseña actual no es correcta." };
    if (error.statusCode === 429) return { ok: false, message: "Demasiados intentos. Espera un minuto y vuelve a probar." };
  }
  console.error("cuenta: no se pudo guardar el cambio");
  return { ok: false, message: fallback };
}

/** Cambia la contraseña del dueño y cierra las demás sesiones abiertas. */
export async function changePassword(form: FormData): Promise<AdminResult> {
  await requireAdmin();
  try {
    const data = passwordSchema.parse(Object.fromEntries(form));
    await auth.api.changePassword({
      body: { currentPassword: data.currentPassword, newPassword: data.newPassword, revokeOtherSessions: true },
      headers: await headers(),
    });
    return { ok: true, message: "Contraseña actualizada. Cerramos las demás sesiones abiertas." };
  } catch (error) {
    return failure(error, "No se pudo cambiar la contraseña. Inténtalo de nuevo.");
  }
}

/** Actualiza el nombre que acompaña al correo en el panel. */
export async function updateAccountName(form: FormData): Promise<AdminResult> {
  await requireAdmin();
  try {
    const data = nameSchema.parse(Object.fromEntries(form));
    await auth.api.updateUser({ body: { name: data.name }, headers: await headers() });
    return { ok: true, message: "Nombre actualizado." };
  } catch (error) {
    return failure(error, "No se pudo actualizar el nombre. Inténtalo de nuevo.");
  }
}
