import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useCarritoStore } from './carrito';

describe('carrito', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.stubGlobal('crypto', { randomUUID: () => 'clave-1' });
  });

  it('suma cantidades y total', () => {
    const c = useCarritoStore();
    c.agregar({ productoId: 'a', nombre: 'Café', precio: 800 });
    c.agregar({ productoId: 'a', nombre: 'Café', precio: 800 });
    expect(c.cantidad).toBe(2);
    expect(c.total).toBe(1600);
  });
  it('quita la línea al llegar a cero', () => {
    const c = useCarritoStore();
    c.agregar({ productoId: 'a', nombre: 'Café', precio: 800 });
    c.cambiar('a', -1);
    expect(c.lineas).toHaveLength(0);
  });
  it('mantiene la clave hasta enviar y luego la renueva', () => {
    const c = useCarritoStore();
    expect(c.clave()).toBe('clave-1');
    expect(c.clave()).toBe('clave-1');
    c.pedidoEnviado('p1');
    expect(c.claveIdempotencia).toBe('');
    expect(c.ultimoPedidoId).toBe('p1');
  });
  it('vacía el carrito al cambiar de mesa', () => {
    const c = useCarritoStore();
    c.usarMesa('t1');
    c.agregar({ productoId: 'a', nombre: 'Café', precio: 800 });
    c.usarMesa('t2');
    expect(c.lineas).toHaveLength(0);
  });
});
