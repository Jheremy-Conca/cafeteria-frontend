/** Los precios se guardan en céntimos de sol. */
export const soles = (centimos: number) => `S/ ${(centimos / 100).toFixed(2)}`;
export const aCentimos = (valor: number | string) => Math.round(Number(valor) * 100);

export const ETIQUETA_ESTADO: Record<string, string> = {
  recibido: 'Recibido',
  confirmado: 'Confirmado',
  en_preparacion: 'En preparación',
  listo: 'Listo',
  servido: 'Servido',
  cerrado: 'Cerrado',
  cancelado: 'Cancelado',
};

export const minutosDesde = (iso: string) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
