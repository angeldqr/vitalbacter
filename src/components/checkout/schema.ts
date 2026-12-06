import { z } from "zod";

// Validación del formulario en el navegador. El servidor vuelve a validar y recalcula el total.
export const checkoutSchema = z.object({
  firstName: z.string().trim().min(2, { error: "Escriba su nombre." }).max(60, { error: "El nombre es demasiado largo." }),
  lastName: z.string().trim().min(2, { error: "Escriba su apellido." }).max(60, { error: "El apellido es demasiado largo." }),
  idNumber: z.string().trim().regex(/^\d{5,12}$/, { error: "Escriba su cédula solo con números, sin puntos ni espacios." }),
  email: z.email({ error: "Escriba un correo válido, por ejemplo ejemplo@correo.com." }),
  phone: z.string().regex(/^3\d{9}$/, { error: "Escriba su celular de 10 dígitos, por ejemplo 3000000000." }),
  department: z.string().min(1, { error: "Seleccione el departamento." }),
  city: z.string().min(1, { error: "Seleccione el municipio." }),
  address: z.string().trim().min(6, { error: "Escriba la dirección completa, con barrio y referencias." }).max(200, { error: "La dirección es demasiado larga." }),
  notes: z.string().trim().max(300, { error: "Las notas pueden tener hasta 300 caracteres." }).optional(),
  dataConsent: z.literal(true, { error: "Debe autorizar el tratamiento de sus datos para continuar." }),
  website: z.string().max(0).optional(),
});

/** Deja solo dígitos y quita el indicativo 57 si lo escribieron. */
export function normalizePhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("57") ? digits.slice(2) : digits;
}
