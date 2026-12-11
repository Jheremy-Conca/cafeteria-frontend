<script setup lang="ts">
import { cva } from 'class-variance-authority';

const variantes = cva('flex items-start gap-2 rounded-2xl p-3 text-sm', {
  variants: {
    variant: {
      error: 'bg-tomate/10 text-tomate ring-1 ring-tomate/20',
      exito: 'bg-hoja/10 text-hoja ring-1 ring-hoja/20',
      info: 'bg-naranja/15 text-cafe ring-1 ring-naranja/30',
    },
  },
  defaultVariants: { variant: 'info' },
});
const props = defineProps<{ variant?: 'error' | 'exito' | 'info'; class?: string }>();
</script>
<template>
  <div role="alert" :class="cn(variantes({ variant: props.variant }), props.class)"><slot /></div>
</template>
