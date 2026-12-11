# Guía de prueba del piloto

Antes de abrir al público, hacer esta prueba con el personal durante 1–2 días, con la carta real cargada y 2–3 mesas.

## Preparación
- [ ] Carta cargada en `/admin/carta` (categorías, productos, precios, disponibilidad).
- [ ] Meseros creados en `/admin/personal` y asignados a sus mesas en `/admin/mesas`.
- [ ] Un QR impreso de prueba pegado en una mesa (no imprimir los definitivos aún).
- [ ] Cada persona entra a `/login` desde su dispositivo y llega a su panel.

## Recorrido del cliente (probar con un celular)
1. Escanear el QR de la mesa → se ve la carta y el número de mesa.
2. Agregar productos con opciones, ir al carrito, cambiar cantidades.
3. Enviar el pedido → aparece la pantalla de seguimiento.
4. Cerrar el navegador y volver a abrir el enlace del pedido → sigue mostrando el estado.
5. Enviar dos veces seguidas el mismo pedido (doble toque) → debe crearse uno solo.

## Recorrido del personal
1. Mesero: ve el pedido nuevo en su panel sin recargar → lo confirma.
2. Barra: ve el pedido confirmado → pasa a "en preparación" → "listo".
3. Mesero: ve "listo" → lo marca como entregado.
4. Cancelar un pedido de prueba y comprobar que el cliente ve "Se canceló".
5. Probar con dos pedidos de mesas distintas: cada mesero solo ve los suyos.

## Qué anotar durante la prueba
- Tiempo desde que el cliente envía hasta que el mesero lo ve.
- Pantallas o textos que confundieron al cliente o al personal.
- Productos o precios mal cargados.
- Momentos en que la página tardó mucho (la primera carga tras un rato sin uso puede tardar si la API está en plan gratuito).

## Después de la prueba
- Revisar el dashboard (`/admin`): los tiempos por etapa deben reflejar lo que pasó.
- Borrar los pedidos de prueba antes de abrir (o empezar con la base limpia).
- Revisar el texto de consentimiento del club con asesoría legal antes de enviar correos reales.
- Imprimir los QR definitivos solo cuando la dirección de la web ya no vaya a cambiar.

## Pendiente fuera del piloto
Cobro en línea (pasarela sin elegir), envío real de correos (n8n o Resend), marca y logo definitivos.
