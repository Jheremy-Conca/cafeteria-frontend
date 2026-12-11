<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' });
</script>

<template>
  <main class="mx-auto grid max-w-3xl gap-4 p-6 sm:grid-cols-2">
    <NuxtLink to="/admin/carta" class="rounded-xl bg-amber-200 p-6 text-xl font-black">Carta</NuxtLink>
    <NuxtLink to="/admin/mesas" class="rounded-xl bg-emerald-200 p-6 text-xl font-black">Mesas y QR</NuxtLink>
  </main>
</template>
