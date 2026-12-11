# Café Central · Web

Aplicación web para una cafetería con mesas numeradas. Cada mesa tiene su QR: el cliente lo escanea, ve la carta, pide y paga desde su celular, sin crear cuenta. El personal trabaja en paneles en tiempo real y la administración ve cómo va el local.

Este repositorio es la parte web (Nuxt). La API está en [cafeteria-backend](https://github.com/Jheremy-Conca/cafeteria-backend).

<p align="center">
  <img src="docs/img/cliente-carta.png" alt="Carta del cliente" width="230" />
  <img src="docs/img/cliente-pago.png" alt="Pago con Yape o Plin" width="230" />
  <img src="docs/img/mesero.png" alt="Panel del mesero" width="230" />
</p>

## Qué hace

**Cliente (sin cuenta)**
- Escanea el QR de su mesa y ve la carta por categorías, con opciones y precios.
- Arma el pedido y lo envía. El carrito se guarda en el dispositivo y un doble toque no duplica el pedido.
- Sigue el estado en vivo: recibido, confirmado, en preparación, listo y servido.
- Paga por **Yape o Plin** (directo, sin intermediarios) o en caja.
- Puede **llamar al mesero** con un botón.
- Puede sumarse al club de visitas dejando su correo con consentimiento y darse de baja cuando quiera.

**Mesero**
- Ve solo los pedidos de sus mesas, sin recargar la página.
- Confirma, sirve y cierra cuentas; cobra en caja o confirma un pago por Yape/Plin.
- Recibe los avisos de "Llamar al mesero".
- Canjea códigos del club.

**Barra y cocina**
- Cola de preparación con el tiempo de espera de cada pedido.

**Administración**
- Resumen con ventas, pedidos por día y por hora, lo más pedido, formas de pago y **cuellos de botella** del servicio.
- Carta, mesas y QR, personal y club de visitas.

## Capturas

| Cola de barra | Resumen de administración |
| --- | --- |
| ![Barra](docs/img/barra.png) | ![Resumen](docs/img/admin-resumen.png) |

| Carta | Mesas y QR |
| --- | --- |
| ![Carta](docs/img/admin-carta.png) | ![Mesas](docs/img/admin-mesas.png) |

| Club de visitas | Ingreso del personal |
| --- | --- |
| ![Club](docs/img/admin-club.png) | ![Login](docs/img/login.png) |

Las capturas usan datos de demostración.

## Tecnología

- **Web:** Nuxt 3, Tailwind CSS 4, Pinia, Vitest. Se despliega en Cloudflare Workers.
- **API:** NestJS 11 con validación Zod (repositorio `cafeteria-backend`), en Render.
- **Datos y autenticación:** Supabase (Postgres con RLS, Auth y Realtime).

Los precios se guardan en céntimos de sol y las horas se agrupan en hora de Lima.

## Cómo está organizado

```
pages/m/[token]/   carta, carrito y seguimiento del cliente
pages/mesero       panel del mesero
pages/barra        cola de preparación
pages/admin/       resumen, carta, mesas, personal y club
components/        piezas compartidas (logo, avisos, canje del club…)
composables/       datos en vivo y llamadas a la API
shared/            copia de los esquemas de la API; mantener igual
docs/              guía del piloto e imágenes
```

## Desarrollo

```bash
pnpm install
cp .env.example .env
pnpm dev
```

```bash
pnpm test        # pruebas
pnpm typecheck   # tipos
pnpm deploy      # publicar en Cloudflare Workers
```

Variables principales (`.env.example`):

| Variable | Para qué sirve |
| --- | --- |
| `NUXT_PUBLIC_API_URL` | Dirección de la API |
| `NUXT_PUBLIC_SUPABASE_URL` / `NUXT_PUBLIC_SUPABASE_KEY` | Proyecto de Supabase y clave anónima (nunca la de servicio) |
| `NUXT_PUBLIC_SITE_URL` | Dirección pública de la web (va dentro de los QR) |
| `NUXT_PUBLIC_NOMBRE_LOCAL` | Nombre del local |
| `NUXT_PUBLIC_YAPE_NUMERO` | Número de Yape/Plin que ve el cliente al pagar |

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
