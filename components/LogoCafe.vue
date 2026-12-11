<script setup lang="ts">
/** Marca del local: icono más nombre. `solo` muestra únicamente el icono. */
defineProps<{ solo?: boolean; class?: string }>();
const { public: cfg } = useRuntimeConfig();
</script>

<template>
  <span class="inline-flex items-center gap-2" :class="$props.class">
    <img src="/favicon.svg" alt="" class="size-9 shrink-0 drop-shadow-sm" />
    <span v-if="!solo" class="titulo text-xl leading-none">{{ cfg.nombreLocal }}</span>
  </span>
</template>
