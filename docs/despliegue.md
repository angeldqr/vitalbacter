# Despliegue con Docker

## Requisitos

- Docker Engine y Compose v2 en la VPS, acceso al proxy inverso y HTTPS.
- Una sola instancia de la aplicación con escritura en SQLite.
- Cuenta de Wompi del comercio. Usar sandbox hasta completar las pruebas y la aprobación del comercio.
- Datos comerciales, contenido, autorizaciones de reseñas y situación sanitaria revisados antes de abrir ventas.

## Variables de entorno

Copia `.env.example` a `.env` y limita sus permisos a quien administra el servidor (`chmod 600 .env`).
No subas ese archivo ni los respaldos al repositorio.

Configura:

| Variable | Uso |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://<tu-dominio>`, sin ruta adicional. |
| `BETTER_AUTH_URL` | La misma URL pública con HTTPS. |
| `BETTER_AUTH_SECRET` | Secreto aleatorio de al menos 32 caracteres. |
| `BETTER_AUTH_API_KEY` | Opcional. Clave del panel de Better Auth Dash; solo servidor. |
| `WOMPI_ENV` | `sandbox` o `production`. |
| `NEXT_PUBLIC_WOMPI_PUBLIC_KEY` | Llave pública del ambiente elegido. |
| `WOMPI_INTEGRITY_SECRET` | Firma del enlace de pago. Solo servidor. |
| `WOMPI_EVENTS_SECRET` | Verificación de eventos. Solo servidor. |
| `WOMPI_PRIVATE_KEY` | Consulta de transacciones y conciliación. Solo servidor. |
| `APP_PORT` | Puerto local publicado; por defecto `3001`. |
| `DATABASE_PATH`, `UPLOADS_DIR` | Compose fija `/data/vitalbacter.db` y `/data/uploads`. |

Genera el secreto de sesión con `openssl rand -hex 32`. No reutilices secretos de otros servicios.
Compose exige `BETTER_AUTH_SECRET` y `BETTER_AUTH_URL`. El contenedor valida antes de las migraciones
que el secreto tenga al menos 32 caracteres; si falta o es corto, termina sin escuchar conexiones.
Fuera de Docker, usa la misma validación antes de iniciar Next:

```sh
NODE_ENV=production node --env-file-if-exists=.env --import ./scripts/validate-env.mts node_modules/next/dist/bin/next start
```

El módulo de autenticación vuelve a validar el secreto antes de atender sesiones.
Las llaves pública, privada y secretos de Wompi deben pertenecer al mismo comercio y ambiente.
El arranque lo comprueba: en producción `WOMPI_ENV` es obligatorio y cada llave debe tener el prefijo de su
ambiente (`pub_prod_`, `prv_prod_`, `prod_integrity_`, `prod_events_`, o los equivalentes `test`). Si no,
el contenedor no arranca. Esto impide marcar como pagados pedidos cobrados con llaves de prueba.
La consulta autenticada es necesaria porque la firma habitual del evento no cubre referencia ni moneda.
No se acepta reasignar un pago firmado usando esos campos sin verificar.

Canales opcionales:

- Correo por Resend (recomendado): verifica el dominio en Resend, define `RESEND_API_KEY` y usa en
  `EMAIL_FROM` un remitente de ese dominio, por ejemplo `"Vital Bacter <pedidos@tudominio.com>"`.
  `OWNER_EMAIL` recibe el aviso con los datos completos del pedido.
- Alternativa por SMTP: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` y `SMTP_PASSWORD` (Gmail exige una
  **contraseña de aplicación** y verificación en dos pasos). Solo se usa si no hay `RESEND_API_KEY`.
- Telegram: `TELEGRAM_BOT_TOKEN` y `TELEGRAM_CHAT_ID`. El dueño debe iniciar conversación con su bot.
- WhatsApp personal del dueño: `CALLMEBOT_PHONE` y `CALLMEBOT_APIKEY`, activados por el dueño en CallMeBot.
- Contacto público: `NEXT_PUBLIC_WHATSAPP_NUMBER` y `NEXT_PUBLIC_FACEBOOK_URL`, si se desean mostrar.

Ningún canal de avisos es obligatorio. Los avisos se ejecutan después de responder y son de mejor esfuerzo:
no tienen cola persistente ni reintentos, y un reinicio puede interrumpirlos. El panel es la fuente operativa
del estado del pedido. WhatsApp por CallMeBot nunca envía mensajes al cliente.

## Construcción y arranque

```sh
docker compose build
docker compose up -d
docker compose ps
docker compose logs --tail=100 app
```

La imagen usa Node 24, salida standalone y usuario sin privilegios. El arranque aplica las migraciones
antes de escuchar conexiones. La construcción usa una base vacía temporal, no datos del servidor.
No se cargan productos de ejemplo en producción. Crea el catálogo desde el panel.
Ejecuta **una vez en producción** `pnpm db:seed` para cargar las dos reseñas iniciales aprobadas.
Dentro de la imagen, donde no hace falta instalar pnpm, usa su comando equivalente:

```sh
docker compose exec -T app node scripts/seed.mts
```

El contenedor ya tiene `NODE_ENV=production`. Si ejecutas el script desde una copia del repositorio,
usa `NODE_ENV=production pnpm db:seed` contra la BD correcta. No añade productos de ejemplo en ese ambiente.
Solo añade las dos capturas de puntualidad y pedido recibido si la tabla de reseñas está completamente vacía.
Repetir el comando no duplica reseñas ni vuelve a publicar las ocultadas desde el panel.
Ejecuta esta carga antes de empezar a servir tráfico o reinicia después, para no conservar una lectura vacía en caché.

Las variables `NEXT_PUBLIC_*` se incorporan durante la construcción. Si cambian, reconstruye la imagen.
Los secretos se pasan solamente al contenedor en ejecución mediante `.env`; nunca como argumentos de construcción.
El contexto excluye `.env`, bases locales, capturas originales y respaldos.

El volumen `vitalbacter-data` conserva SQLite y las imágenes al recrear contenedores.
No ejecutes `docker compose down -v`: eliminaría los datos persistentes.
Si usas un directorio montado en lugar del volumen, prepara permisos para UID/GID `1001:1001`.

## Proxy inverso y HTTPS

Si el proxy corre en el host, envía tráfico a `127.0.0.1:3001` (o al `APP_PORT` elegido).
El puerto no se publica en todas las interfaces.

Ejemplo orientativo para Nginx en el host:

```nginx
server {
    listen 443 ssl;
    server_name <tu-dominio>;
    # Configura aquí el certificado y su clave con tu mecanismo de TLS.
    client_max_body_size 6m;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_buffering off;
        proxy_read_timeout 60s;
    }
}
```

Configura también la redirección de HTTP a HTTPS. No caches `/admin`, `/api/auth`, `/pedido` ni respuestas
con cookies de sesión. Conserva los encabezados de caché y `Vary` de Next; no caches respuestas de acciones.
Reemplaza los encabezados de IP del visitante; no confíes en valores enviados por el cliente.
Si hay un CDN delante, configura explícitamente sus rangos de confianza en el proxy.
El límite de checkout cuenta pedidos creados, no errores de validación o stock: 15 por IP en 10 minutos.
Las direcciones IPv6 se agrupan por bloque /64. Además hay un tope global de 200 pedidos sin pagar
en 10 minutos, y los pedidos que nunca se pagaron se borran a los 30 días.
Sin IP válida se registra la incidencia y se aplica un límite global ampliado de 150 pedidos en 10 minutos.
Los límites de checkout y acceso viven en memoria y se reinician al reiniciar el contenedor.

Si el proxy está en otro contenedor, configura `PROXY_NETWORK` con el nombre de su red externa existente:

```sh
docker compose -f docker-compose.yml -f docker/compose.proxy.yml up -d --build
```

Dirige el proxy al servicio `app:3000` dentro de esa red. No hace falta publicar otro puerto.
Usa siempre los mismos archivos `-f` al administrar ese despliegue.

### VPS actual (Caddy compartido)

En la VPS de producción el proyecto vive en `/opt/vitalbacter`, separado de otros proyectos.
Los puertos 80 y 443 los atiende el contenedor Caddy de otro proyecto. Para no tocar ese proyecto:

- `/opt/vitalbacter/docker-compose.override.yml` (solo en la VPS) une el servicio a la red externa del Caddy
  con el alias `vitalbacter`, y fija límites de memoria y procesos. Compose lo carga automáticamente.
- El Caddyfile compartido tiene un bloque para el dominio que envía a `vitalbacter:3000` y reemplaza
  `X-Real-IP` por la IP real del visitante (`header_up X-Real-IP {remote_host}`). Es el único encabezado de IP
  que leen la tienda y el acceso al panel. `www` redirige al dominio sin `www`.
- Si el otro proyecto reemplaza su Caddyfile al desplegar, hay que volver a añadir ese bloque.
  Guarda una copia del Caddyfile antes de cada cambio.

Comandos en la VPS, siempre con el mismo nombre de proyecto:

```sh
cd /opt/vitalbacter
docker compose -p vitalbacter build
docker compose -p vitalbacter up -d
docker compose -p vitalbacter logs --tail=100 app
```

## Crear el administrador

No existe registro público. Todo usuario creado por el script tiene acceso administrativo.
El script no habilita registro ni crea una sesión.

Abre un shell temporal para no guardar la contraseña en el historial:

```sh
docker compose exec app sh
read -r -p "Correo: " ADMIN_EMAIL
stty -echo
read -r -p "Contraseña (12 a 128 caracteres): " ADMIN_PASSWORD
stty echo
echo
export ADMIN_EMAIL ADMIN_PASSWORD
node scripts/admin-create.mts
unset ADMIN_EMAIL ADMIN_PASSWORD
exit
```

En local: `node --env-file-if-exists=.env scripts/admin-create.mts`.
También acepta `--email`, `--password` y `--name`; evita contraseñas en argumentos porque pueden aparecer
en el historial y en la lista de procesos. Accede después a `https://<tu-dominio>/admin/login`.
El comando `pnpm admin:create` requiere añadir el script correspondiente a `package.json`;
el comando directo anterior no depende de ese alias.

## Configurar Wompi

En el panel del comercio, configura la URL de eventos:

```text
https://<tu-dominio>/api/wompi/events
```

La redirección de checkout se construye como `https://<tu-dominio>/pedido/<referencia>`.
El servidor verifica el checksum, ambiente, referencia, moneda e importe antes de modificar el pedido.
Los eventos repetidos no duplican el descuento de inventario ni los avisos.
Si el evento habitual no firma referencia y moneda, se consulta la transacción con la llave privada.
Ante un fallo temporal se devuelve un error para permitir reintentos del proveedor.

Prueba en sandbox: aprobado, rechazado, pendiente, evento repetido, firma inválida, importe cambiado y
retorno antes del evento. Revisa inventario y pedido en el panel. Comprueba los canales opcionales por separado.
No uses transacciones reales para estas pruebas.

El inventario se descuenta solo al confirmar pago, no se reserva al iniciar checkout.
Dos compradores podrían pagar las últimas unidades. Una aprobación válida siempre queda registrada como pagada,
incluso después de un rechazo, error, anulación o cancelación. Las transacciones rechazadas no bloquean reintentos.
Si el pedido estaba cancelado, se marca «Pago recibido después de cancelar el pedido».
Si falta stock de algún artículo, no se asigna inventario parcial: se conserva el pago y se muestra
«Stock insuficiente: revisar existencias o devolver el pago». Nunca se produce inventario negativo.
Resolver esa situación exige comprobar existencias y preparar la asignación manualmente, o devolver el dinero en Wompi.
Repetir el evento no intenta asignar otra vez ese inventario.

Otra transacción aprobada para un pedido ya pagado, enviado o entregado no vuelve a descontar stock ni sustituye
el primer pago: genera la alerta «Pago duplicado: revisar devolución en Wompi».
Una anulación del pago actual antes de enviar cambia el estado a anulado y repone únicamente stock asignado,
una sola vez. Después del envío conserva el estado y genera una alerta, sin reponer unidades.
Las anulaciones de otra transacción no modifican el pago vigente.
La idempotencia conserva también marcas de asignación omitida y reposición; no deben borrarse manualmente.

Todas estas incidencias aparecen destacadas en lista y detalle del panel, y se avisan al dueño por los canales
configurados, además de la confirmación normal cuando corresponda. «Marcar como revisada» solo limpia la alerta;
no devuelve dinero, no cambia el estado ni modifica existencias.
Cancelar un pedido ya pagado exige devolver primero el dinero en Wompi y confirmarlo en el formulario.
El panel no ejecuta devoluciones bancarias. Al cancelar, repone únicamente las existencias que se asignaron, una sola vez.
Las escrituras de pedidos, panel y sesiones se serializan dentro del proceso. El cliente SQLite configura
un timeout de bloqueo de 5 segundos para cada conexión. Mantén una sola instancia de escritura y evita migraciones
o tareas administrativas externas simultáneas durante operaciones delicadas.

## Imágenes y privacidad

Las subidas aceptan JPG, PNG y WebP de máximo 5 MB; se decodifican, eliminan metadatos y convierten a WebP
de hasta 1600 px. No se aceptan SVG ni animaciones. Se sirven por `/media/<identificador>.webp`.
Los archivos de esa ruta son públicos y tienen caché de un año; publica únicamente material autorizado
y anonimizado. Ocultar una reseña no revoca copias descargadas ni la URL de su imagen.
Recorta o difumina nombres, avatares, direcciones, teléfonos y guías antes de subirlos.

## Respaldo diario de SQLite e imágenes

El script usa la API de respaldo en línea de SQLite; no copia a ciegas una base abierta con WAL.
Después copia las imágenes inmutables. Cada ejecución crea una carpeta nueva en `/data/backups`.
Los respaldos contienen datos personales: restringe su acceso y cifra las copias externas.

```sh
docker compose exec -T app node scripts/backup.mts
```

Ejemplo de cron del host, todos los días a las 03:15, ajustando la ruta del proyecto:

```cron
15 3 * * * cd /ruta/al/proyecto && docker compose exec -T app node scripts/backup.mts >> /ruta/privada/respaldos.log 2>&1
```

Comprueba el código de salida y supervisa el cron. Copia regularmente `/data/backups` a otro equipo o
almacenamiento cifrado: un respaldo dentro del mismo volumen no protege frente a pérdida de la VPS.
El script conserva los últimos **7 respaldos completos** y elimina los anteriores después de completar uno nuevo.
Los directorios parciales llevan un prefijo distinto y no desplazan respaldos completos; revisa fallos para no
acumular parciales. La rotación solo considera nombres generados por este script y no elimina directorios ajenos.
La copia externa debe tener su propia retención conforme a las obligaciones legales y capacidad disponible.

Para restaurar:

1. Detén la aplicación y conserva una copia del volumen actual.
2. Desde un contenedor auxiliar que monte el volumen, copia el `vitalbacter.db` elegido a `/data/vitalbacter.db`.
3. Retira los archivos `vitalbacter.db-wal` y `vitalbacter.db-shm` antiguos, solo con la aplicación detenida.
4. Restaura la carpeta `uploads` del mismo respaldo y conserva propietario `1001:1001`.
5. Inicia la aplicación, revisa `/api/health`, pedidos e imágenes, y verifica la integridad de SQLite.

Prueba una restauración en un volumen distinto antes de confiar en el procedimiento.
No expongas `/data` ni respaldos mediante el proxy.
