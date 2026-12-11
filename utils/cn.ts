import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Une clases condicionales y resuelve conflictos de Tailwind (igual que en shadcn). */
export const cn = (...entradas: ClassValue[]) => twMerge(clsx(entradas));
