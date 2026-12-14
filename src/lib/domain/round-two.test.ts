import { describe, expect, it } from "vitest";
import { checkoutSchema } from "./checkout-schema";
import { mergeAlerts, paymentDecision, PAYMENT_ALERTS } from "./order-state";
import { validateProductionAuth } from "./environment";
import { backupNamesToRemove } from "./backups";

describe("reglas de aprobación y anulación", () => {
  it.each(["pending", "declined", "error", "voided", "expired", "cancelled"] as const)("acepta el dinero recibido desde %s", (status) => {
    expect(paymentDecision({ status, wompiTransactionId: "rechazo" }, { id: "aprobado", status: "APPROVED" }).approve).toBe(true);
  });
  it("avisa cuando el pago llega después del cierre por tiempo", () => {
    expect(paymentDecision({ status: "expired", wompiTransactionId: null }, { id: "tarde", status: "APPROVED" }))
      .toEqual({ status: "paid", approve: true, restore: false, alert: PAYMENT_ALERTS.expired });
  });
  it("avisa del cobro duplicado sin crear otra transición a pagado", () => {
    expect(paymentDecision({ status: "paid", wompiTransactionId: "primero" }, { id: "segundo", status: "APPROVED" }))
      .toEqual({ status: "paid", approve: false, restore: false, alert: PAYMENT_ALERTS.duplicate });
  });
  it("solo devuelve al inventario una anulación anterior al envío", () => {
    expect(paymentDecision({ status: "paid", wompiTransactionId: "pago" }, { id: "pago", status: "VOIDED" }).restore).toBe(true);
    expect(paymentDecision({ status: "shipped", wompiTransactionId: "pago" }, { id: "pago", status: "VOIDED" }))
      .toEqual({ status: "shipped", approve: false, restore: false, alert: PAYMENT_ALERTS.shippedVoid });
  });
  it("conserva causas distintas sin duplicarlas", () => {
    expect(mergeAlerts("primera", "primera", "segunda")).toBe("primera\nsegunda");
    expect(mergeAlerts(null, undefined)).toBeNull();
  });
});

it("valida el municipio contra el departamento, no solo su existencia", () => {
  const input = {
    lines: [{ productId: 1, quantity: 1 }], firstName: "Cliente", lastName: "de ejemplo",
    idNumber: "00000000", email: "ejemplo@correo.com", phone: "3000000000",
    department: "Atlántico", city: "Barranquilla", address: "Dirección de ejemplo", dataConsent: true,
  };
  expect(checkoutSchema.safeParse(input).success).toBe(true);
  for (const changes of [{ department: "Inventado" }, { city: "Medellín" }, { city: "Inventado" }]) {
    expect(checkoutSchema.safeParse({ ...input, ...changes }).success).toBe(false);
  }
});

it("exige un secreto de producción y permite el efímero del build", () => {
  for (const secret of [undefined, "", "a".repeat(31), " ".repeat(32)]) {
    expect(() => validateProductionAuth({ NODE_ENV: "production", BETTER_AUTH_SECRET: secret })).toThrow(/BETTER_AUTH_SECRET/);
  }
  expect(() => validateProductionAuth({ NODE_ENV: "production", BETTER_AUTH_SECRET: "a".repeat(32) })).not.toThrow();
  expect(() => validateProductionAuth({ NODE_ENV: "development" })).not.toThrow();
});

it("conserva siete respaldos y no selecciona directorios ajenos o parciales", () => {
  const names = Array.from({ length: 9 }, (_, i) => `2026-12-${String(i + 1).padStart(2, "0")}T03-00-00-000Z-00000000`);
  expect(backupNamesToRemove([...names.reverse(), "uploads", "../datos", ".partial-respaldo"])).toEqual([
    "2026-12-02T03-00-00-000Z-00000000", "2026-12-01T03-00-00-000Z-00000000",
  ]);
  expect(() => backupNamesToRemove(names, 0)).toThrow();
});
