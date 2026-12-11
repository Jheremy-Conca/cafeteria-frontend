<script setup lang="ts">
defineProps<{ texto?: string; pantalla?: boolean }>();
</script>

<template>
  <div
    class="flex flex-col items-center justify-center gap-4"
    :class="pantalla ? 'fixed inset-0 z-50 bg-tinta granos text-naranja' : 'py-12 text-cafe'"
    role="status"
    aria-live="polite"
  >
    <TazaCafe class="size-24 animate-flota" />
    <p class="titulo text-xl" :class="pantalla ? 'text-crema' : 'text-tinta'">{{ $props.texto ?? 'Preparando tu café' }}</p>
    <div class="flex gap-1.5" aria-hidden="true">
      <span v-for="n in 3" :key="n" class="size-2 animate-bounce rounded-full bg-naranja" :style="{ animationDelay: `${n * 0.15}s` }" />
    </div>
  </div>
</template>
