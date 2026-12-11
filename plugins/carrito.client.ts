const CLAVE = 'cafeteria-carrito';

export default defineNuxtPlugin(() => {
  const store = useCarritoStore();
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado) store.$patch(JSON.parse(guardado));
  } catch {
    localStorage.removeItem(CLAVE);
  }
  store.$subscribe((_, estado) => localStorage.setItem(CLAVE, JSON.stringify(estado)));
});
