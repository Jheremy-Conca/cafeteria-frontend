<script setup lang="ts">
import { cva } from 'class-variance-authority';
import { Loader2 } from 'lucide-vue-next';

const variantes = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-naranja focus-visible:ring-offset-2 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-tinta text-white shadow-md shadow-tinta/20 hover:bg-cafe',
        acento: 'bg-naranja text-tinta shadow-md shadow-naranja/30 hover:brightness-105',
        secundario: 'bg-white text-tinta shadow-sm ring-1 ring-tinta/10 hover:bg-leche',
        fantasma: 'text-tinta hover:bg-tinta/5',
        peligro: 'bg-tomate text-white hover:brightness-110',
      },
      size: { default: 'h-11 px-5', sm: 'h-9 px-3', lg: 'h-12 px-7 text-base', icon: 'size-10' },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);
const props = defineProps<{
  variant?: 'default' | 'acento' | 'secundario' | 'fantasma' | 'peligro';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  cargando?: boolean;
  class?: string;
}>();
</script>

<template>
  <button :class="cn(variantes({ variant: props.variant, size: props.size }), props.class)" :disabled="props.cargando">
    <Loader2 v-if="props.cargando" class="size-4 animate-spin" />
    <slot />
  </button>
</template>
