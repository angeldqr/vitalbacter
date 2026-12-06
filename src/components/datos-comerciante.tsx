import { COMERCIANTE } from "@/data/site";

export function DatosComerciante() {
  return (
    <dl>
      <dt>Nombre o razón social</dt>
      <dd>{COMERCIANTE.nombre}</dd>
      <dt>Cédula o NIT</dt>
      <dd>{COMERCIANTE.identificacion}</dd>
      <dt>Dirección</dt>
      <dd>{COMERCIANTE.direccion}</dd>
      <dt>Ciudad</dt>
      <dd>{COMERCIANTE.ciudad}</dd>
      <dt>Correo electrónico</dt>
      <dd>{COMERCIANTE.correo}</dd>
      <dt>Teléfono</dt>
      <dd>{COMERCIANTE.telefono}</dd>
    </dl>
  );
}
