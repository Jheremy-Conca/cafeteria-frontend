<script setup lang="ts">
const route = useRoute();
const token = route.params.token as string;
</script>

<template>
  <main class="mx-auto max-w-md p-6">
    <h1 class="text-2xl font-black">Carta</h1>
    <p class="mt-2 text-sm text-gray-600">Mesa {{ token.slice(0, 6) }}…</p>
  </main>
</template>
