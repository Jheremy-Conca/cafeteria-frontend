import { defineStore } from 'pinia';

export interface LineaCarrito {
  productoId: string;
  nombre: string;
  precio: number;
  cantidad: number;
}

export const useCarritoStore = defineStore('carrito', {
  state: () => ({ lineas: [] as LineaCarrito[] }),
  getters: {
    total: (s) => s.lineas.reduce((t, l) => t + l.precio * l.cantidad, 0),
  },
  actions: {
    agregar(linea: Omit<LineaCarrito, 'cantidad'>) {
      const existente = this.lineas.find((l) => l.productoId === linea.productoId);
      if (existente) existente.cantidad++;
      else this.lineas.push({ ...linea, cantidad: 1 });
    },
    vaciar() {
      this.lineas = [];
    },
  },
});
