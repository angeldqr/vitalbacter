import { COMERCIANTE } from "@/data/site";

export function DatosComerciante() {
  return (
    <dl>
      <dt>Nombre</dt>
      <dd>{COMERCIANTE.nombre}</dd>
      <dt>Identificación</dt>
      <dd>{COMERCIANTE.identificacion}</dd>
      <dt>Dirección de notificación</dt>
      <dd>{COMERCIANTE.direccion}</dd>
      <dt>Ciudad</dt>
      <dd>{COMERCIANTE.ciudad}</dd>
      <dt>Correo electrónico</dt>
      <dd>
        <a href={`mailto:${COMERCIANTE.correo}`}>{COMERCIANTE.correo}</a>
      </dd>
      <dt>Teléfono</dt>
      <dd>
        <a href={`tel:${COMERCIANTE.telefonoEnlace}`}>{COMERCIANTE.telefono}</a>
      </dd>
      <dt>Horario de atención</dt>
      <dd>{COMERCIANTE.horario}</dd>
    </dl>
  );
}
