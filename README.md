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
