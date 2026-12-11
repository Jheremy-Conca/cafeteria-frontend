import { describe, expect, it } from 'vitest';
import { puedeCancelar, siguienteEstado } from './index';

describe('estados de pedido', () => {
  it('avanza en orden', () => {
    expect(siguienteEstado('recibido')).toBe('confirmado');
    expect(siguienteEstado('cerrado')).toBeNull();
  });
  it('cancela solo hasta en preparación', () => {
    expect(puedeCancelar('en_preparacion')).toBe(true);
    expect(puedeCancelar('listo')).toBe(false);
  });
});
