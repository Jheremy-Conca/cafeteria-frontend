<script setup lang="ts">
async function salir() {
  await useSupabase().auth.signOut();
  await navigateTo('/login');
}
</script>

<template>
  <div class="min-h-screen bg-stone-50">
    <header class="flex items-center gap-4 border-b bg-white px-6 py-3">
      <NuxtLink to="/admin" class="font-black">Administración</NuxtLink>
      <NuxtLink to="/admin" class="text-sm text-stone-600 hover:underline">Resumen</NuxtLink>
      <NuxtLink to="/admin/carta" class="text-sm text-stone-600 hover:underline">Carta</NuxtLink>
      <NuxtLink to="/admin/mesas" class="text-sm text-stone-600 hover:underline">Mesas y QR</NuxtLink>
      <NuxtLink to="/admin/club" class="text-sm text-stone-600 hover:underline">Club</NuxtLink>
      <NuxtLink to="/admin/personal" class="text-sm text-stone-600 hover:underline">Personal</NuxtLink>
      <button class="ml-auto text-sm text-stone-500 hover:underline" @click="salir">Salir</button>
    </header>
    <slot />
  </div>
</template>
