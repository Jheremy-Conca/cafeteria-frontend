<script setup lang="ts">
import { cva } from 'class-variance-authority';

const variantes = cva('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold', {
  variants: {
    variant: {
      default: 'bg-tinta text-white',
      acento: 'bg-naranja/20 text-cafe',
      exito: 'bg-hoja/15 text-hoja',
      peligro: 'bg-tomate/15 text-tomate',
      suave: 'bg-tinta/5 text-tinta/70',
    },
  },
  defaultVariants: { variant: 'default' },
});
const props = defineProps<{ variant?: 'default' | 'acento' | 'exito' | 'peligro' | 'suave'; class?: string }>();
</script>
<template>
  <span :class="cn(variantes({ variant: props.variant }), props.class)"><slot /></span>
</template>
