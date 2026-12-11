import { afterEach, describe, expect, it, vi } from "vitest";
import { buildCheckoutUrl, fetchWompiTransaction } from "./client";
import { integritySignature } from "../domain/wompi";

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("consulta de transacciones", () => {
  const payment = {
    id: "pago-ejemplo", reference: "VB-EJEMPLO", status: "APPROVED",
    amount_in_cents: 2500000, currency: "COP", payment_method_type: "NEQUI",
  };
  it.each(["sandbox", "production"])("consulta %s autenticado y sin caché", async (environment) => {
    vi.stubEnv("WOMPI_ENV", environment);
    vi.stubEnv("WOMPI_PRIVATE_KEY", "credencial-de-prueba");
    const fetcher = vi.fn(async () => Response.json({ data: payment }));
    vi.stubGlobal("fetch", fetcher);
    expect(await fetchWompiTransaction(payment.id)).toEqual(payment);
    expect(fetcher).toHaveBeenCalledWith(`https://${environment}.wompi.co/v1/transactions/pago-ejemplo`, expect.objectContaining({
      cache: "no-store",
      headers: { Authorization: "Bearer credencial-de-prueba", Accept: "application/json" },
      signal: expect.any(AbortSignal),
    }));
  });
  it("rechaza identificadores ajenos, otras monedas y errores del proveedor", async () => {
    vi.stubEnv("WOMPI_PRIVATE_KEY", "credencial-de-prueba");
    vi.stubEnv("WOMPI_ENV", "sandbox");
    const fetcher = vi.fn(async () => Response.json({ data: { ...payment, id: "otro-pago" } }));
    vi.stubGlobal("fetch", fetcher);
    await expect(fetchWompiTransaction(payment.id)).rejects.toThrow();
    fetcher.mockImplementation(async () => Response.json({ data: { ...payment, currency: "USD" } }));
    await expect(fetchWompiTransaction(payment.id)).rejects.toThrow();
    fetcher.mockImplementation(async () => new Response(null, { status: 503 }));
    await expect(fetchWompiTransaction(payment.id)).rejects.toThrow();
  });
  it("no hace solicitudes si falta la llave o el identificador contiene rutas", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    vi.stubEnv("WOMPI_PRIVATE_KEY", "");
    await expect(fetchWompiTransaction("pago-ejemplo")).rejects.toThrow();
    vi.stubEnv("WOMPI_PRIVATE_KEY", "credencial-de-prueba");
    await expect(fetchWompiTransaction("../otro")).rejects.toThrow();
    expect(fetcher).not.toHaveBeenCalled();
  });
});

const customer = {
  lines: [{ productId: 1, quantity: 1 }], firstName: "Cliente", lastName: "de ejemplo",
  idNumber: "00000000", email: "ejemplo@correo.com", phone: "3000000000",
  department: "Atlántico", city: "Barranquilla", address: "Dirección de ejemplo", dataConsent: true as const,
};

it("no crea pagos con llaves de un ambiente distinto", () => {
  vi.stubEnv("WOMPI_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://tienda.ejemplo.co");
  vi.stubEnv("NEXT_PUBLIC_WOMPI_PUBLIC_KEY", "pub_test_llave-de-prueba");
  vi.stubEnv("WOMPI_INTEGRITY_SECRET", "test_integrity_secreto-de-prueba");
  expect(() => buildCheckoutUrl("VB-EJEMPLO", 25000, customer)).toThrow(/ambiente/);
});

it("construye checkout con monto en centavos, firma y datos del comprador codificados", () => {
  vi.stubEnv("WOMPI_ENV", "sandbox");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://localhost:3001");
  vi.stubEnv("NEXT_PUBLIC_WOMPI_PUBLIC_KEY", "pub_test_llave-de-prueba");
  vi.stubEnv("WOMPI_INTEGRITY_SECRET", "test_integrity_secreto-de-prueba");
  const url = new URL(buildCheckoutUrl("VB-EJEMPLO", 25000, customer));
  expect(url.searchParams.get("amount-in-cents")).toBe("2500000");
  expect(url.searchParams.get("signature:integrity")).toBe(integritySignature("VB-EJEMPLO", 2500000, "COP", "test_integrity_secreto-de-prueba"));
  expect(url.searchParams.get("redirect-url")).toBe("http://localhost:3001/pedido/VB-EJEMPLO");
  expect(url.searchParams.get("customer-data:full-name")).toBe("Cliente de ejemplo");
  expect(url.searchParams.get("customer-data:email")).toBe("ejemplo@correo.com");
});
