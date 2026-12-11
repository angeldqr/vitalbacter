import { describe, expect, it } from "vitest";
import { validatePaymentConfiguration, validateProductionAuth } from "./environment";

const secret = "x".repeat(32);
const production = {
  NODE_ENV: "production", WOMPI_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://tienda.ejemplo.co",
  NEXT_PUBLIC_WOMPI_PUBLIC_KEY: "pub_prod_a", WOMPI_PRIVATE_KEY: "prv_prod_b",
  WOMPI_INTEGRITY_SECRET: "prod_integrity_c", WOMPI_EVENTS_SECRET: "prod_events_d",
};

describe("configuración de producción", () => {
  it("exige HTTPS para el panel salvo en pruebas locales", () => {
    expect(() => validateProductionAuth({ NODE_ENV: "production", BETTER_AUTH_SECRET: secret, BETTER_AUTH_URL: "http://tienda.ejemplo.co" })).toThrow(/https/);
    expect(() => validateProductionAuth({ NODE_ENV: "production", BETTER_AUTH_SECRET: secret, BETTER_AUTH_URL: "http://localhost:3001" })).not.toThrow();
    expect(() => validateProductionAuth({ NODE_ENV: "production", BETTER_AUTH_SECRET: secret, BETTER_AUTH_URL: "https://tienda.ejemplo.co" })).not.toThrow();
    expect(() => validateProductionAuth({ NODE_ENV: "production", BETTER_AUTH_SECRET: "corto" })).toThrow();
  });

  it("acepta llaves coherentes con el ambiente de Wompi", () => {
    expect(() => validatePaymentConfiguration(production)).not.toThrow();
    expect(() => validatePaymentConfiguration({
      NODE_ENV: "production", WOMPI_ENV: "sandbox", NEXT_PUBLIC_WOMPI_PUBLIC_KEY: "pub_test_a", WOMPI_EVENTS_SECRET: "test_events_d",
    })).not.toThrow();
  });

  it("rechaza llaves de prueba en producción, mezclas y ambiente implícito", () => {
    expect(() => validatePaymentConfiguration({ ...production, WOMPI_PRIVATE_KEY: "prv_test_b" })).toThrow(/WOMPI_PRIVATE_KEY/);
    expect(() => validatePaymentConfiguration({ ...production, WOMPI_ENV: undefined })).toThrow(/WOMPI_ENV/);
    expect(() => validatePaymentConfiguration({ ...production, WOMPI_ENV: "prod" })).toThrow();
    expect(() => validatePaymentConfiguration({ ...production, NEXT_PUBLIC_SITE_URL: "http://tienda.ejemplo.co" })).toThrow(/https/);
  });

  it("permite arrancar sin pagos configurados", () => {
    expect(() => validatePaymentConfiguration({ NODE_ENV: "production" })).not.toThrow();
  });
});
