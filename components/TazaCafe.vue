<script setup lang="ts">
/** Taza con vapor animado; se usa en la pantalla de carga y en el ingreso. */
defineProps<{ class?: string }>();
</script>

<template>
  <svg viewBox="0 0 120 120" fill="none" :class="$props.class" aria-hidden="true">
    <g stroke="currentColor" stroke-width="4" stroke-linecap="round" opacity="0.9">
      <path class="animate-vapor" style="transform-origin: 44px 34px" d="M44 38c-6-6 6-10 0-18" />
      <path class="animate-vapor" style="animation-delay: 0.5s; transform-origin: 60px 34px" d="M60 38c-6-6 6-10 0-18" />
      <path class="animate-vapor" style="animation-delay: 1s; transform-origin: 76px 34px" d="M76 38c-6-6 6-10 0-18" />
    </g>
    <path d="M26 50h62v22a24 24 0 0 1-24 24H50a24 24 0 0 1-24-24V50Z" fill="currentColor" />
    <path d="M88 56h6a10 10 0 0 1 0 20h-8" stroke="currentColor" stroke-width="6" stroke-linecap="round" />
    <ellipse cx="57" cy="50" rx="31" ry="5" fill="#f08a24" />
    <ellipse cx="57" cy="106" rx="42" ry="5" fill="currentColor" opacity="0.25" />
  </svg>
</template>
