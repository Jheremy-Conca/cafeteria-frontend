import { defineStore } from 'pinia';

export interface LineaCarrito {
  productoId: string;
  nombre: string;
  precio: number;
  cantidad: number;
}

/** El carrito se guarda en el dispositivo (ver plugins/carrito.client.ts) para sobrevivir a cortes de internet. */
export const useCarritoStore = defineStore('carrito', {
  state: () => ({
    token: '' as string,
    lineas: [] as LineaCarrito[],
    claveIdempotencia: '' as string,
    ultimoPedidoId: '' as string,
  }),
  getters: {
    total: (s) => s.lineas.reduce((t, l) => t + l.precio * l.cantidad, 0),
    cantidad: (s) => s.lineas.reduce((n, l) => n + l.cantidad, 0),
  },
  actions: {
    usarMesa(token: string) {
      if (this.token !== token) {
        this.token = token;
        this.lineas = [];
        this.claveIdempotencia = '';
        this.ultimoPedidoId = '';
      }
    },
    agregar(linea: Omit<LineaCarrito, 'cantidad'>) {
      const existente = this.lineas.find((l) => l.productoId === linea.productoId);
      if (existente) existente.cantidad++;
      else this.lineas.push({ ...linea, cantidad: 1 });
    },
    cambiar(productoId: string, delta: number) {
      const l = this.lineas.find((x) => x.productoId === productoId);
      if (!l) return;
      l.cantidad = Math.min(20, l.cantidad + delta);
      if (l.cantidad <= 0) this.lineas = this.lineas.filter((x) => x !== l);
    },
    /** Una clave por intento de envío: un doble toque o un reintento crean un solo pedido. */
    clave() {
      if (!this.claveIdempotencia) this.claveIdempotencia = crypto.randomUUID();
      return this.claveIdempotencia;
    },
    pedidoEnviado(id: string) {
      this.ultimoPedidoId = id;
      this.lineas = [];
      this.claveIdempotencia = '';
    },
  },
});
