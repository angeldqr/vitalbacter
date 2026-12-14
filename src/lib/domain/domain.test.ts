import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { calculateOrder, toCents } from "./cart";
import { createReference, referencePattern } from "./reference";
import { assertAdminTransition, canTransition, paymentTransition } from "./order-state";
import { eventIsFresh, integritySignature, verifyEventChecksum, type SignedEvent } from "./wompi";
import { checkoutSchema } from "./checkout-schema";

const catalog = [{ id: 1, name: "Producto de ejemplo", priceCop: 25000, stock: 5, active: true }];

describe("totales del pedido", () => {
  it("usa precios del catálogo y agrupa líneas repetidas", () => {
    expect(calculateOrder([{ productId: 1, quantity: 1 }, { productId: 1, quantity: 2 }], catalog))
      .toEqual({ totalCop: 75000, items: [{ productId: 1, name: catalog[0].name, quantity: 3, unitPriceCop: 25000 }] });
  });
  it.each([0, -1, 1.5, 100, NaN, Infinity])("rechaza cantidad %s", (quantity) => {
    expect(() => calculateOrder([{ productId: 1, quantity }], catalog)).toThrow();
  });
  it("rechaza carrito vacío, producto ausente, inactivo y stock agregado insuficiente", () => {
    expect(() => calculateOrder([], catalog)).toThrow();
    expect(() => calculateOrder([{ productId: 2, quantity: 1 }], catalog)).toThrow();
    expect(() => calculateOrder([{ productId: 1, quantity: 1 }], [{ ...catalog[0], active: false }])).toThrow();
    expect(() => calculateOrder([{ productId: 1, quantity: 3 }, { productId: 1, quantity: 3 }], catalog)).toThrow();
  });
  it.each([0, -1, 1.1, Number.MAX_SAFE_INTEGER])("rechaza precio inseguro %s", (price) => {
    expect(() => toCents(price)).toThrow();
  });
});

it("genera referencias impredecibles sin colisiones", () => {
  const references = Array.from({ length: 1000 }, createReference);
  expect(new Set(references).size).toBe(1000);
  expect(references.every((reference) => referencePattern.test(reference))).toBe(true);
});

describe("firmas", () => {
  const secret = "secreto-de-prueba";
  const event: SignedEvent = {
    data: { transaction: { id: "pago-ejemplo", status: "APPROVED", amount_in_cents: 2500000, currency: "COP" } },
    timestamp: 1700000000,
    signature: { properties: ["transaction.id", "transaction.status", "transaction.amount_in_cents"] },
  };
  const checksum = createHash("sha256").update(`pago-ejemploAPPROVED25000001700000000${secret}`).digest("hex");
  it("respeta el orden de la firma de integridad", () => {
    expect(integritySignature("VB-EJEMPLO", 2500000, "COP", secret))
      .toBe(createHash("sha256").update(`VB-EJEMPLO2500000COP${secret}`).digest("hex"));
  });
  it("acepta checksum del encabezado o del cuerpo, incluso mayúsculas", () => {
    expect(verifyEventChecksum(event, secret, checksum.toUpperCase())).toBe(true);
    expect(verifyEventChecksum({ ...event, signature: { ...event.signature, checksum } }, secret)).toBe(true);
  });
  it("rechaza cambios, propiedades ausentes, vacías y firmas malformadas", () => {
    expect(verifyEventChecksum(event, "otro", checksum)).toBe(false);
    expect(verifyEventChecksum(event, secret, "00")).toBe(false);
    expect(verifyEventChecksum(event, secret, "z".repeat(64))).toBe(false);
    for (const properties of [[], ["transaction.id"], [...event.signature.properties, "transaction.missing"], [...event.signature.properties, "__proto__.x"]]) {
      expect(verifyEventChecksum({ ...event, signature: { properties } }, secret, checksum)).toBe(false);
    }
  });
  it("acepta eventos dentro de la ventana de reintentos de Wompi y rechaza repeticiones viejas", () => {
    const now = 1700000000 * 1000;
    expect(eventIsFresh(1700000000, now)).toBe(true);
    expect(eventIsFresh(1700000000 - 25 * 3600, now)).toBe(true);
    expect(eventIsFresh(1700000000 - 49 * 3600, now)).toBe(false);
    expect(eventIsFresh(1700000000 + 49 * 3600, now)).toBe(false);
  });
  it("resuelve propiedades dinámicas respetando su orden", () => {
    const properties = [...event.signature.properties, "transaction.currency"];
    const hash = createHash("sha256").update(`pago-ejemploAPPROVED2500000COP1700000000${secret}`).digest("hex");
    expect(verifyEventChecksum({ ...event, signature: { properties } }, secret, hash)).toBe(true);
  });
});

describe("estados", () => {
  it("impide retrocesos y pagos repetidos", () => {
    expect(paymentTransition("pending", "APPROVED")).toBe("paid");
    expect(paymentTransition("paid", "DECLINED")).toBe("paid");
    expect(paymentTransition("shipped", "APPROVED")).toBe("shipped");
    expect(paymentTransition("cancelled", "APPROVED")).toBe("paid");
    expect(paymentTransition("expired", "APPROVED")).toBe("paid");
    expect(canTransition("pending", "expired")).toBe(true);
    expect(canTransition("delivered", "cancelled")).toBe(false);
  });
  it("exige guía y limita los cambios manuales", () => {
    expect(() => assertAdminTransition("pending", "shipped")).toThrow();
    expect(() => assertAdminTransition("pending", "paid")).toThrow();
    expect(() => assertAdminTransition("paid", "shipped")).not.toThrow();
    expect(() => assertAdminTransition("paid", "delivered")).toThrow();
    expect(() => assertAdminTransition("shipped", "delivered")).not.toThrow();
  });
});

it("valida consentimiento, honeypot y datos del comprador", () => {
  const input = {
    lines: [{ productId: 1, quantity: 1 }], firstName: "Cliente", lastName: "de ejemplo",
    idNumber: "00000000", email: "ejemplo@correo.com", phone: "3000000000",
    department: "Atlántico", city: "Barranquilla", address: "Dirección de ejemplo", dataConsent: true, website: "",
  };
  expect(checkoutSchema.safeParse(input).success).toBe(true);
  expect(checkoutSchema.safeParse({ ...input, dataConsent: false }).success).toBe(false);
  expect(checkoutSchema.safeParse({ ...input, website: "spam" }).success).toBe(false);
  expect(checkoutSchema.safeParse({ ...input, lines: [{ productId: 1, quantity: "1" }] }).success).toBe(false);
});
