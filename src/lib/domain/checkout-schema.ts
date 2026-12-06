import { z } from "zod";
import divipola from "../../data/divipola.json" with { type: "json" };

const requiredText = (max: number) => z.string().trim().min(1, "Completa este campo.").max(max);

export const checkoutSchema = z.object({
  lines: z.array(z.object({
    productId: z.number().int().positive(),
    quantity: z.number().int().min(1).max(99),
  })).min(1).max(50),
  firstName: requiredText(80),
  lastName: requiredText(80),
  idNumber: z.string().trim().regex(/^\d{5,15}$/, "Revisa el documento."),
  email: z.email("Revisa el correo.").max(254),
  phone: z.string().trim().regex(/^3\d{9}$/, "Usa un celular colombiano de 10 dígitos."),
  department: requiredText(80),
  city: requiredText(100),
  address: requiredText(250),
  notes: z.string().trim().max(1000).optional(),
  dataConsent: z.literal(true, { error: "Debes autorizar el tratamiento de datos." }),
  website: z.literal("").optional(),
}).superRefine((input, context) => {
  const department = divipola.find((entry) => entry.departamento === input.department);
  if (!department) {
    context.addIssue({ code: "custom", path: ["department"], message: "Selecciona un departamento válido." });
  } else if (!department.municipios.includes(input.city)) {
    context.addIssue({ code: "custom", path: ["city"], message: "Selecciona un municipio del departamento elegido." });
  }
});
