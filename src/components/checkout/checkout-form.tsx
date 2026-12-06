"use client";

import Link from "next/link";
import { useState } from "react";
import { z } from "zod";
import { reconcile, type CatalogItem } from "@/components/cart/cart-rows";
import { rememberOrder, useCartLines, useHydrated } from "@/components/cart/cart-store";
import { checkoutSchema, normalizePhone } from "@/components/checkout/schema";
import divipola from "@/data/divipola.json";
import { formatCop } from "@/data/format";
import { MAX_POR_PRODUCTO } from "@/data/limites";
import { createOrder } from "@/lib/actions/checkout";
import type { CheckoutInput } from "@/lib/contracts";

type NombreCampo = keyof CheckoutInput;
type Errores = Partial<Record<NombreCampo, string>>;

const INICIAL = {
  firstName: "",
  lastName: "",
  idNumber: "",
  email: "",
  phone: "",
  department: "",
  city: "",
  address: "",
  notes: "",
  website: "",
  dataConsent: false,
};

function Campo({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">{label}</label>
      {children}
      {hint && !error && <p id={`${id}-ayuda`} className="mt-1 text-base text-tinta/80">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1 text-base font-semibold text-alerta">{error}</p>}
    </div>
  );
}

export function CheckoutForm({ products }: { products: CatalogItem[] }) {
  const lines = useCartLines();
  const hydrated = useHydrated();
  const { rows, unavailable, adjusted, total } = reconcile(lines, products);
  // El pedido se envía con lo que hay en el catálogo; si eso difiere del carrito, la persona debe confirmarlo.
  const hayCambios = unavailable.length > 0 || adjusted.length > 0;
  const firmaCambios = JSON.stringify([unavailable, adjusted]);
  const [cambiosConfirmados, setCambiosConfirmados] = useState<string | null>(null);
  const confirmado = !hayCambios || cambiosConfirmados === firmaCambios;

  const [v, setV] = useState(INICIAL);
  const [errores, setErrores] = useState<Errores>({});
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const municipios = divipola.find((d) => d.departamento === v.department)?.municipios ?? [];
  const set = (campo: keyof typeof INICIAL, valor: string | boolean) => setV((prev) => ({ ...prev, [campo]: valor }));

  // Atributos comunes de accesibilidad de cada control.
  const aria = (campo: NombreCampo, ayuda = false) => ({
    id: `campo-${campo}`,
    "aria-invalid": errores[campo] ? true : undefined,
    "aria-describedby": errores[campo] ? `campo-${campo}-error` : ayuda ? `campo-${campo}-ayuda` : undefined,
  });

  if (!hydrated) return <p className="mt-8" role="status">Cargando su pedido…</p>;

  if (rows.length === 0) {
    return (
      <div className="mt-8 max-w-[60ch] border-l-4 border-sol bg-bruma p-6">
        <p className="font-display text-2xl text-tinta">No hay productos en su pedido</p>
        <p className="mt-2">Agregue un producto al carrito para poder continuar.</p>
        <Link href="/#productos" className="btn btn-sol mt-5">Ver productos</Link>
      </div>
    );
  }

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando) return;
    setErrorServidor(null);

    if (!confirmado) {
      setErrorServidor("Confirme los cambios en su pedido o vuelva al carrito para revisarlos.");
      document.getElementById("confirmar-cambios")?.focus();
      return;
    }

    const parsed = checkoutSchema.safeParse({ ...v, phone: normalizePhone(v.phone), notes: v.notes || undefined });
    if (!parsed.success) {
      const campos = z.flattenError(parsed.error).fieldErrors as Record<string, string[] | undefined>;
      const nuevos: Errores = {};
      for (const [k, msgs] of Object.entries(campos)) if (msgs?.[0]) nuevos[k as NombreCampo] = msgs[0];
      setErrores(nuevos);
      const primero = Object.keys(nuevos)[0];
      document.getElementById(`campo-${primero}`)?.focus();
      return;
    }
    setErrores({});

    setEnviando(true);
    try {
      const sent = rows.map((r) => ({ productId: r.product.id, quantity: r.quantity }));
      const result = await createOrder({ ...parsed.data, lines: sent });
      if (result.ok) {
        rememberOrder(result.reference, sent);
        window.location.assign(result.checkoutUrl);
        return;
      }
      setErrorServidor(result.error);
      if (result.fieldErrors) setErrores(result.fieldErrors);
    } catch {
      setErrorServidor(
        "No pudimos crear su pedido en este momento. Intente de nuevo en unos minutos o escríbanos por WhatsApp.",
      );
    }
    setEnviando(false);
  }

  const hayErrores = Object.keys(errores).length > 0;

  return (
    <form onSubmit={enviar} noValidate className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-10">
        {hayCambios && (
          <section aria-labelledby="titulo-cambios" className="border-l-4 border-sol bg-blanco p-5">
            <h2 id="titulo-cambios" className="font-display text-2xl text-tinta">Cambiamos su pedido según las existencias</h2>
            <ul className="mt-3 list-disc space-y-1 pl-5">
              {unavailable.map((u) => (
                <li key={u.productId}>{u.name ?? "Un producto"}: ya no está disponible y se quitó del pedido.</li>
              ))}
              {adjusted.map((a) => (
                <li key={a.name}>
                  {a.name}: pidió {a.from} y quedan {a.to}
                  {a.to === MAX_POR_PRODUCTO ? " (máximo por pedido)" : " disponibles"}.
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-start gap-3">
              <input
                id="confirmar-cambios"
                type="checkbox"
                className="mt-1 size-6 shrink-0 accent-agua-profundo"
                checked={cambiosConfirmados === firmaCambios}
                onChange={(e) => setCambiosConfirmados(e.target.checked ? firmaCambios : null)}
              />
              <label htmlFor="confirmar-cambios">Entiendo los cambios y quiero continuar con este pedido.</label>
            </div>
            <Link href="/carrito" className="enlace mt-3 inline-block font-semibold">Volver al carrito para revisarlo</Link>
          </section>
        )}

        {(hayErrores || errorServidor) && (
          <div role="alert" className="border-l-4 border-alerta bg-blanco p-4 font-semibold text-alerta">
            {errorServidor ?? "Revise los campos marcados en rojo para continuar."}
          </div>
        )}

        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="mb-4 font-display text-2xl text-ambar">Sus datos</legend>
          <Campo id="campo-firstName" label="Nombre" error={errores.firstName}>
            <input {...aria("firstName")} className="campo" value={v.firstName} onChange={(e) => set("firstName", e.target.value)} autoComplete="given-name" />
          </Campo>
          <Campo id="campo-lastName" label="Apellido" error={errores.lastName}>
            <input {...aria("lastName")} className="campo" value={v.lastName} onChange={(e) => set("lastName", e.target.value)} autoComplete="family-name" />
          </Campo>
          <Campo id="campo-idNumber" label="Cédula" error={errores.idNumber} hint="Solo números. La pide la pasarela de pago.">
            <input {...aria("idNumber", true)} className="campo" value={v.idNumber} onChange={(e) => set("idNumber", e.target.value)} inputMode="numeric" autoComplete="off" />
          </Campo>
          <Campo id="campo-phone" label="Celular" error={errores.phone} hint="10 dígitos. Lo usamos para coordinar la entrega.">
            <input {...aria("phone", true)} className="campo" value={v.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" autoComplete="tel-national" />
          </Campo>
          <div className="sm:col-span-2">
            <Campo id="campo-email" label="Correo electrónico" error={errores.email} hint="Aquí le enviamos la confirmación del pedido.">
              <input {...aria("email", true)} className="campo" type="email" value={v.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />
            </Campo>
          </div>
        </fieldset>

        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="mb-4 font-display text-2xl text-ambar">Dirección de entrega</legend>
          <Campo id="campo-department" label="Departamento" error={errores.department}>
            <select
              {...aria("department")}
              className="campo"
              value={v.department}
              onChange={(e) => setV((prev) => ({ ...prev, department: e.target.value, city: "" }))}
            >
              <option value="">Seleccione…</option>
              {divipola.map((d) => (
                <option key={d.departamento} value={d.departamento}>{d.departamento}</option>
              ))}
            </select>
          </Campo>
          <Campo id="campo-city" label="Municipio" error={errores.city}>
            <select {...aria("city")} className="campo" value={v.city} disabled={!v.department} onChange={(e) => set("city", e.target.value)}>
              <option value="">{v.department ? "Seleccione…" : "Primero elija el departamento"}</option>
              {municipios.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </Campo>
          <div className="sm:col-span-2">
            <Campo id="campo-address" label="Dirección" error={errores.address} hint="Calle, número, barrio y referencias para encontrarle.">
              <input {...aria("address", true)} className="campo" value={v.address} onChange={(e) => set("address", e.target.value)} autoComplete="street-address" />
            </Campo>
          </div>
          <div className="sm:col-span-2">
            <Campo id="campo-notes" label="Notas del pedido (opcional)" error={errores.notes}>
              <textarea {...aria("notes")} className="campo min-h-24" rows={3} value={v.notes} onChange={(e) => set("notes", e.target.value)} />
            </Campo>
          </div>
        </fieldset>

        {/* Campo trampa para robots: las personas no lo ven ni lo llenan. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="campo-website">No escriba aquí</label>
          <input id="campo-website" name="website" tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set("website", e.target.value)} />
        </div>

        <div>
          <div className="flex items-start gap-3">
            <input
              {...aria("dataConsent")}
              type="checkbox"
              className="mt-1 size-6 shrink-0 accent-agua-profundo"
              checked={v.dataConsent}
              onChange={(e) => set("dataConsent", e.target.checked)}
            />
            <label htmlFor="campo-dataConsent">
              Autorizo el tratamiento de mis datos personales para gestionar este pedido, según la{" "}
              <Link href="/legal/privacidad" target="_blank" className="enlace font-semibold">
                política de privacidad y tratamiento de datos<span className="sr-only"> (se abre en una pestaña nueva)</span>
              </Link>
              .
            </label>
          </div>
          {errores.dataConsent && <p id="campo-dataConsent-error" className="mt-1 text-base font-semibold text-alerta">{errores.dataConsent}</p>}
        </div>
      </div>

      <aside className="self-start border-2 border-ambar/60 bg-blanco p-6 lg:sticky lg:top-24">
        <h2 className="font-display text-2xl text-ambar">Su pedido</h2>
        <ul className="mt-4 space-y-2">
          {rows.map((r) => (
            <li key={r.product.id} className="flex justify-between gap-3">
              <span>{r.quantity} × {r.product.name}</span>
              <span className="shrink-0 font-semibold">{formatCop(r.product.priceCop * r.quantity)}</span>
            </li>
          ))}
        </ul>
        {errores.lines && (
          <p id="campo-lines-error" className="mt-3 font-semibold text-alerta">
            Revise los artículos y cantidades de su pedido (máximo {MAX_POR_PRODUCTO} por producto).{" "}
            <Link href="/carrito" className="enlace">Corregir en el carrito</Link>
          </p>
        )}
        <p className="mt-4 flex items-baseline justify-between gap-4 border-t border-tinta/15 pt-4 text-xl">
          <span>Total productos</span>
          <strong className="font-display text-3xl text-tinta">{formatCop(total)}</strong>
        </p>
        <p className="mt-4 border-l-4 border-sol bg-bruma p-3 text-base font-semibold">
          El envío se paga contra entrega a InterRapidísimo.
        </p>
        <button type="submit" className="btn btn-sol mt-6 w-full" disabled={enviando}>
          {enviando ? "Creando su pedido…" : "Ir a pagar"}
        </button>
        <p className="mt-3 text-base text-tinta/80">Pagará en la pasarela segura de Wompi.</p>
        <Link href="/carrito" className="enlace mt-3 inline-block text-base font-semibold">Volver al carrito</Link>
      </aside>
    </form>
  );
}
