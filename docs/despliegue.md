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
| `WOMPI_ENV` | `sandbox` o `production`. |
| `NEXT_PUBLIC_WOMPI_PUBLIC_KEY` | Llave pública del ambiente elegido. |
| `WOMPI_INTEGRITY_SECRET` | Firma del enlace de pago. Solo servidor. |
| `WOMPI_EVENTS_SECRET` | Verificación de eventos. Solo servidor. |
| `WOMPI_PRIVATE_KEY` | Consulta de transacciones y conciliación. Solo servidor. |
| `APP_PORT` | Puerto local publicado; por defecto `3001`. |
| `DATABASE_PATH`, `UPLOADS_DIR` | Compose fija `/data/vitalbacter.db` y `/data/uploads`. |

Genera el secreto de sesión con `openssl rand -hex 32`. No reutilices secretos de otros servicios.
Las llaves pública, privada y secretos de Wompi deben pertenecer al mismo comercio y ambiente.
La consulta autenticada es necesaria porque la firma habitual del evento no cubre referencia ni moneda.
No se acepta reasignar un pago firmado usando esos campos sin verificar.

Canales opcionales:

- Correo: `RESEND_API_KEY`, `EMAIL_FROM` con remitente verificado; `OWNER_EMAIL` para el aviso al dueño.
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
El límite de checkout y de acceso es por proceso y se reinicia al reiniciar el contenedor.

Si el proxy está en otro contenedor, configura `PROXY_NETWORK` con el nombre de su red externa existente:

```sh
docker compose -f docker-compose.yml -f docker/compose.proxy.yml up -d --build
```

Dirige el proxy al servicio `app:3000` dentro de esa red. No hace falta publicar otro puerto.
Usa siempre los mismos archivos `-f` al administrar ese despliegue.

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
Dos compradores podrían pagar las últimas unidades. Si no alcanza el stock al confirmar, la transacción local
se revierte y el evento devuelve `409`; revisa el pago en Wompi, repón existencias para reintentarlo o
gestiona la devolución. No se registra una entrega ficticia ni inventario negativo.
Una aprobación tardía de un pedido cancelado tampoco lo reactiva: revisa el pago para devolverlo si corresponde.
Los estados de pago finales no se reabren automáticamente.
Cancelar un pedido ya pagado exige devolver primero el dinero en Wompi y confirmarlo en el formulario.
El panel no ejecuta devoluciones bancarias. Al cancelar, repone existencias una sola vez.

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
Define retención de acuerdo con obligaciones legales y capacidad de disco.
El script no elimina respaldos automáticamente.

Para restaurar:

1. Detén la aplicación y conserva una copia del volumen actual.
2. Desde un contenedor auxiliar que monte el volumen, copia el `vitalbacter.db` elegido a `/data/vitalbacter.db`.
3. Retira los archivos `vitalbacter.db-wal` y `vitalbacter.db-shm` antiguos, solo con la aplicación detenida.
4. Restaura la carpeta `uploads` del mismo respaldo y conserva propietario `1001:1001`.
5. Inicia la aplicación, revisa `/api/health`, pedidos e imágenes, y verifica la integridad de SQLite.

Prueba una restauración en un volumen distinto antes de confiar en el procedimiento.
No expongas `/data` ni respaldos mediante el proxy.
