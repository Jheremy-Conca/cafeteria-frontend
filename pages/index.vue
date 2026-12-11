<script setup lang="ts">
const { public: cfg } = useRuntimeConfig();
</script>

<template>
  <main class="mx-auto max-w-md p-6">
    <h1 class="titulo text-5xl">{{ cfg.nombreLocal }}</h1>
    <p class="mt-3 text-sm text-stone-600">Escanea el QR de tu mesa para ver la carta.</p>
  </main>
</template>
