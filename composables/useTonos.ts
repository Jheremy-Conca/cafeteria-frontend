/** Colores por categoría; se repiten en orden. Las clases van completas para que Tailwind las detecte. */
export const TONOS = [
  { fondo: 'bg-tomate', texto: 'text-white', pastilla: 'bg-tomate text-white', boton: 'bg-white text-tomate' },
  { fondo: 'bg-hoja', texto: 'text-white', pastilla: 'bg-hoja text-white', boton: 'bg-white text-hoja' },
  { fondo: 'bg-naranja', texto: 'text-tinta', pastilla: 'bg-naranja text-tinta', boton: 'bg-tinta text-white' },
  { fondo: 'bg-tinta', texto: 'text-white', pastilla: 'bg-tinta text-white', boton: 'bg-naranja text-tinta' },
] as const;

export const tonoDe = (i: number) => TONOS[i % TONOS.length];
