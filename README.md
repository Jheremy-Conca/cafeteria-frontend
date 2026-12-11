# Cafetería · Web

Pantallas de cliente, personal y administración (Nuxt). Se despliega en Cloudflare Workers.

## Desarrollo

```bash
pnpm install
cp .env.example .env
pnpm dev
```

- `pages/m/[token].vue`: carta del cliente al escanear el QR de la mesa.
- `pages/mesero`, `pages/barra`, `pages/admin`: paneles del personal.
- `shared/` es una copia de `src/shared` del repositorio de la api; mantenerlas iguales.

## Despliegue

```bash
pnpm deploy
```

## Fase 1

- `/login`: ingreso del personal con Supabase Auth.
- `/admin/carta`: categorías y productos (precio, agotado, destino).
- `/admin/mesas`: zona, activar y rotar el QR de cada mesa; `/admin/mesas/imprimir` genera las hojas de QR.
- `/m/<token>`: carta del cliente con pestañas por categoría y carrito.

## Fase 2

- `/m/<token>/carrito` y `/m/<token>/pedido/<id>`: envío del pedido y seguimiento. El carrito se guarda en el dispositivo.
- `/mesero` y `/barra`: paneles en vivo (Supabase Realtime) con aviso de falta de conexión.

## Ver la app en local

Hacen falta los dos repos y un proyecto de Supabase (puede ser el gratuito de desarrollo).

1. En Supabase, ejecutar en el editor SQL, en orden: `0001_esquema_inicial.sql`, `0002_pedidos_tiempo_real.sql`, `seed.sql` y, para tener datos de prueba, `seed_demo.sql` (están en `cafeteria-backend/supabase`).
2. Crear un usuario en Authentication y agregar su fila en la tabla `staff` con rol `admin`.
3. Backend: copiar `.env.example` a `.env`, completar las claves de Supabase y correr `pnpm install && pnpm start:dev` (puerto 3001).
4. Frontend: copiar `.env.example` a `.env`, completar `NUXT_PUBLIC_SUPABASE_URL` y `NUXT_PUBLIC_SUPABASE_KEY` (clave anónima) y correr `pnpm install && pnpm dev` (puerto 3000).
5. Abrir `http://localhost:3000/login` para el personal. Para la carta del cliente, copiar el token de una mesa desde `/admin/mesas` y abrir `http://localhost:3000/m/<token>`. Desde el celular, usar la IP de la computadora en lugar de `localhost` y ponerla en `NUXT_PUBLIC_SITE_URL` y `NUXT_PUBLIC_API_URL`.

El nombre del local se cambia con `NUXT_PUBLIC_NOMBRE_LOCAL`, el número de Yape/Plin que ve el cliente con `NUXT_PUBLIC_YAPE_NUMERO`, y los colores en `assets/css/main.css`.

## Club (fase 4)

- `/admin/club`: clientes, campañas de reactivación (vista previa de destinatarios y envío) y canje de códigos en caja.
- `/baja`: página pública a la que lleva el enlace del correo; pide confirmar antes de darse de baja.
- `shared/index.ts` es copia de `cafeteria-backend/src/shared/index.ts`: copiar de nuevo si cambia.

## Personal y mesas

- `/admin/personal`: crear meseros, barra y administradores (usuario + ficha), cambiar rol y desactivar.
- `/admin/mesas`: cada mesa tiene su selector de mesero, y un aviso permite asignar de una vez todas las mesas activas sin mesero. Sin mesero asignado, el panel `/mesero` queda vacío.
