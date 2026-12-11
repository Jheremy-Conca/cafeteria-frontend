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
