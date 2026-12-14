"use client";

import Link from "next/link";
import { ChevronsUpDown, CircleX, ShoppingBag, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { reconcile, type CatalogItem } from "@/components/cart/cart-rows";
import { rememberOrder, useCartLines, useHydrated } from "@/components/cart/cart-store";
import { checkoutSchema, normalizePhone } from "@/components/checkout/schema";
import { enlace } from "@/components/styles";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Field, FieldDescription, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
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

const control = "h-12 border-marino/40 bg-blanco px-3 text-base md:text-base";
const casilla = "mt-0.5 size-6 rounded-md border-marino/50 bg-blanco [&_svg]:size-4";

function Campo({ id, label, error, hint, className, children }: { id: string; label: string; error?: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <Field data-invalid={error ? true : undefined} className={className}>
      <FieldLabel htmlFor={id} className="text-base font-semibold text-marino">
        {label}
      </FieldLabel>
      {children}
      {hint && !error && (
        <FieldDescription id={`${id}-ayuda`} className="text-base text-marino/80">
          {hint}
        </FieldDescription>
      )}
      {error && (
        <p id={`${id}-error`} className="text-base font-semibold text-destructive">
          {error}
        </p>
      )}
    </Field>
  );
}

// Quita tildes para que "bogota" encuentre "Bogotá, D.C.".
const sinTildes = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const filtrar = (valor: string, busqueda: string) => (sinTildes(valor).includes(sinTildes(busqueda)) ? 1 : 0);

/** Combobox con búsqueda para el municipio (Popover + Command). */
function Municipio({
  municipios,
  value,
  onChange,
  disabled,
  ...aria
}: {
  municipios: string[];
  value: string;
  onChange: (v: string) => void;
  disabled: boolean;
  id: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  const [abierto, setAbierto] = useState(false);
  return (
    <Popover open={abierto} onOpenChange={setAbierto}>
      <PopoverTrigger asChild>
        <Button
          {...aria}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={abierto}
          disabled={disabled}
          className={`${control} w-full justify-between font-normal ${value ? "" : "text-marino/70"}`}
        >
          <span className="truncate">{value || (disabled ? "Primero elija el departamento" : "Busque su municipio")}</span>
          <ChevronsUpDown aria-hidden="true" className="size-5 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--radix-popover-trigger-width) min-w-64 bg-blanco p-0">
        <Command filter={filtrar} className="bg-blanco">
          <CommandInput placeholder="Escriba para buscar…" aria-label="Buscar municipio" className="h-10 text-base focus-visible:outline-none" />
          <CommandList>
            <CommandEmpty className="text-base">No encontramos ese municipio.</CommandEmpty>
            <CommandGroup>
              {municipios.map((m) => (
                <CommandItem
                  key={m}
                  value={m}
                  data-checked={value === m}
                  onSelect={() => {
                    onChange(m);
                    setAbierto(false);
                  }}
                  className="py-2 text-base"
                >
                  {m}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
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

  // Un campo ya marcado se vuelve a validar mientras se corrige: el rojo se quita en cuanto el dato es válido.
  function revalidar(campo: keyof typeof INICIAL, valor: string | boolean) {
    setErrores((prev) => {
      if (!(campo in prev) || !(campo in checkoutSchema.shape)) return prev;
      const esquema = checkoutSchema.shape[campo as keyof typeof checkoutSchema.shape];
      const dato = campo === "phone" ? normalizePhone(String(valor)) : campo === "notes" ? String(valor) || undefined : valor;
      const resultado = esquema.safeParse(dato);
      const siguiente = { ...prev };
      if (resultado.success) delete siguiente[campo as NombreCampo];
      else siguiente[campo as NombreCampo] = resultado.error.issues[0]?.message ?? prev[campo as NombreCampo];
      return siguiente;
    });
  }
  const set = (campo: keyof typeof INICIAL, valor: string | boolean) => {
    setV((prev) => ({ ...prev, [campo]: valor }));
    revalidar(campo, valor);
  };
  const elegirDepartamento = (d: string) => {
    setV((prev) => ({ ...prev, department: d, city: "" }));
    revalidar("department", d);
  };

  // Atributos comunes de accesibilidad de cada control.
  const aria = (campo: NombreCampo, ayuda = false) => ({
    id: `campo-${campo}`,
    "aria-invalid": errores[campo] ? true : undefined,
    "aria-describedby": errores[campo] ? `campo-${campo}-error` : ayuda ? `campo-${campo}-ayuda` : undefined,
  });

  if (!hydrated) return <p className="mt-8" role="status">Cargando su pedido…</p>;

  if (rows.length === 0) {
    return (
      <Card className="mt-8 max-w-xl rounded-3xl bg-blanco py-8 text-base ring-border">
        <CardContent className="px-6">
          <ShoppingBag aria-hidden="true" className="size-8 text-lago" />
          <p className="mt-3 font-heading tracking-tight font-semibold text-2xl text-marino">No hay productos en su pedido</p>
          <p className="mt-2">Agregue un producto al carrito para poder continuar.</p>
          <Button asChild size="xl" className="mt-5">
            <Link href="/#productos">Ver productos</Link>
          </Button>
        </CardContent>
      </Card>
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
      // Con errores por campo basta con marcarlos: el aviso general desaparece al corregirlos.
      if (result.fieldErrors && Object.keys(result.fieldErrors).length) setErrores(result.fieldErrors);
      else setErrorServidor(result.error);
    } catch {
      setErrorServidor(
        "No pudimos crear su pedido en este momento. Intente de nuevo en unos minutos o escríbanos por WhatsApp.",
      );
    }
    setEnviando(false);
  }

  const hayErrores = Object.keys(errores).length > 0;
  const legend = "mb-1 font-heading text-2xl font-semibold text-marino data-[variant=legend]:text-2xl sm:col-span-2";

  return (
    <form onSubmit={enviar} noValidate className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-10">
        {hayCambios && (
          <Alert className="rounded-2xl border-lago/25 bg-accent px-5 py-5 text-base text-marino *:[svg]:size-6 *:[svg]:text-marino">
            <TriangleAlert aria-hidden="true" />
            <AlertTitle id="titulo-cambios" className="font-heading tracking-tight text-2xl font-semibold text-marino">
              Cambiamos su pedido según las existencias
            </AlertTitle>
            <AlertDescription className="text-base text-marino">
              <ul className="mt-2 list-disc space-y-1 pl-5">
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
                <Checkbox
                  id="confirmar-cambios"
                  className={casilla}
                  checked={cambiosConfirmados === firmaCambios}
                  onCheckedChange={(c) => setCambiosConfirmados(c === true ? firmaCambios : null)}
                />
                <label htmlFor="confirmar-cambios">Entiendo los cambios y quiero continuar con este pedido.</label>
              </div>
              <Link href="/carrito" className={`${enlace} mt-3 inline-block`}>
                Volver al carrito para revisarlo
              </Link>
            </AlertDescription>
          </Alert>
        )}

        {(hayErrores || errorServidor) && (
          <Alert variant="destructive" className="rounded-lg border-destructive/50 px-4 py-3 text-base font-semibold *:[svg]:size-5">
            <CircleX aria-hidden="true" />
            <AlertDescription className="text-base text-destructive">{errorServidor ?? "Revise los campos marcados en rojo para continuar."}</AlertDescription>
          </Alert>
        )}

        <FieldSet className="grid gap-5 sm:grid-cols-2">
          <FieldLegend className={legend}>Sus datos</FieldLegend>
          <Campo id="campo-firstName" label="Nombre" error={errores.firstName}>
            <Input {...aria("firstName")} className={control} value={v.firstName} onChange={(e) => set("firstName", e.target.value)} autoComplete="given-name" />
          </Campo>
          <Campo id="campo-lastName" label="Apellido" error={errores.lastName}>
            <Input {...aria("lastName")} className={control} value={v.lastName} onChange={(e) => set("lastName", e.target.value)} autoComplete="family-name" />
          </Campo>
          <Campo id="campo-idNumber" label="Cédula" error={errores.idNumber} hint="Solo números. La pide la pasarela de pago.">
            <Input {...aria("idNumber", true)} className={control} value={v.idNumber} onChange={(e) => set("idNumber", e.target.value)} inputMode="numeric" autoComplete="off" />
          </Campo>
          <Campo id="campo-phone" label="Celular" error={errores.phone} hint="10 dígitos. Lo usamos para coordinar la entrega.">
            <Input {...aria("phone", true)} className={control} value={v.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" autoComplete="tel-national" />
          </Campo>
          <Campo id="campo-email" label="Correo electrónico" error={errores.email} hint="Aquí le enviamos la confirmación del pedido." className="sm:col-span-2">
            <Input {...aria("email", true)} className={control} type="email" value={v.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />
          </Campo>
        </FieldSet>

        <Separator />

        <FieldSet className="grid gap-5 sm:grid-cols-2">
          <FieldLegend className={legend}>Dirección de entrega</FieldLegend>
          <Campo id="campo-department" label="Departamento" error={errores.department}>
            <Select value={v.department} onValueChange={elegirDepartamento}>
              <SelectTrigger {...aria("department")} className={`${control} w-full data-[size=default]:h-12`}>
                <SelectValue placeholder="Seleccione…" />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-80 bg-blanco">
                {divipola.map((d) => (
                  <SelectItem key={d.departamento} value={d.departamento} className="py-2 text-base">
                    {d.departamento}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Campo>
          <Campo id="campo-city" label="Municipio" error={errores.city}>
            <Municipio {...aria("city")} municipios={municipios} value={v.city} disabled={!v.department} onChange={(m) => set("city", m)} />
          </Campo>
          <Campo id="campo-address" label="Dirección" error={errores.address} hint="Calle, número, barrio y referencias para encontrarle." className="sm:col-span-2">
            <Input {...aria("address", true)} className={control} value={v.address} onChange={(e) => set("address", e.target.value)} autoComplete="street-address" />
          </Campo>
          <Campo id="campo-notes" label="Notas del pedido (opcional)" error={errores.notes} className="sm:col-span-2">
            <Textarea {...aria("notes")} className="min-h-24 border-marino/40 bg-blanco px-3 text-base md:text-base" rows={3} value={v.notes} onChange={(e) => set("notes", e.target.value)} />
          </Campo>
        </FieldSet>

        {/* Campo trampa para robots: las personas no lo ven ni lo llenan. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="campo-website">No escriba aquí</label>
          <input id="campo-website" name="website" tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set("website", e.target.value)} />
        </div>

        <div>
          <div className="flex items-start gap-3">
            <Checkbox {...aria("dataConsent")} className={casilla} checked={v.dataConsent} onCheckedChange={(c) => set("dataConsent", c === true)} />
            <label htmlFor="campo-dataConsent">
              Autorizo el tratamiento de mis datos personales para gestionar este pedido, según la{" "}
              <Link href="/legal/privacidad" target="_blank" className={enlace}>
                política de privacidad y tratamiento de datos<span className="sr-only"> (se abre en una pestaña nueva)</span>
              </Link>
              .
            </label>
          </div>
          {errores.dataConsent && (
            <p id="campo-dataConsent-error" className="mt-1 text-base font-semibold text-destructive">
              {errores.dataConsent}
            </p>
          )}
        </div>
      </div>

      <Card className="self-start rounded-3xl bg-blanco text-base ring-1 ring-border lg:sticky lg:top-24">
        <CardContent className="px-6">
          <h2 className="font-heading tracking-tight font-semibold text-2xl text-marino">Su pedido</h2>
          <ul className="mt-4 space-y-2">
            {rows.map((r) => (
              <li key={r.product.id} className="flex justify-between gap-3">
                <span>
                  {r.quantity} × {r.product.name}
                </span>
                <span className="shrink-0 font-semibold">{formatCop(r.product.priceCop * r.quantity)}</span>
              </li>
            ))}
          </ul>
          {errores.lines && (
            <p id="campo-lines-error" className="mt-3 font-semibold text-destructive">
              Revise los artículos y cantidades de su pedido (máximo {MAX_POR_PRODUCTO} por producto).{" "}
              <Link href="/carrito" className={enlace}>
                Corregir en el carrito
              </Link>
            </p>
          )}
          <Separator className="my-4" />
          <p className="flex items-baseline justify-between gap-4 text-xl">
            <span>Total productos</span>
            <strong className="font-heading tracking-tight text-3xl font-semibold text-marino">{formatCop(total)}</strong>
          </p>
          <p className="mt-4 rounded-md bg-escarcha p-3 font-semibold">El valor del envío va por cuenta del cliente y se paga contra entrega al recibir el paquete.</p>
          <Button type="submit" size="xl" className="mt-6 w-full" disabled={enviando}>
            {enviando ? "Creando su pedido…" : "Ir a pagar"}
          </Button>
          <p className="mt-3 text-marino/80">Pagará en la pasarela segura de Wompi.</p>
          <Link href="/carrito" className={`${enlace} mt-3 inline-block`}>
            Volver al carrito
          </Link>
        </CardContent>
      </Card>
    </form>
  );
}
