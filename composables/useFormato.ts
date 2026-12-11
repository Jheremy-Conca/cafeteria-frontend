/** Los precios se guardan en céntimos de sol. */
export const soles = (centimos: number) => `S/ ${(centimos / 100).toFixed(2)}`;
export const aCentimos = (valor: number | string) => Math.round(Number(valor) * 100);
