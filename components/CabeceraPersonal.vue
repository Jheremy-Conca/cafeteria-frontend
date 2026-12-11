<script setup lang="ts">
import { LogOut } from 'lucide-vue-next';

defineProps<{ titulo: string }>();

const correo = ref('');
onMounted(async () => {
  const { data } = await useSupabase().auth.getSession();
  correo.value = data.session?.user.email ?? '';
});

async function salir() {
  await useSupabase().auth.signOut();
  await navigateTo('/login');
}
</script>

<template>
  <header class="flex items-center gap-3">
    <h1 class="titulo text-3xl">{{ titulo }}</h1>
    <span v-if="correo" class="ml-auto hidden truncate text-xs text-tinta/60 sm:block">{{ correo }}</span>
    <button class="flex items-center gap-1 rounded-xl bg-tinta px-3 py-2 text-sm font-bold text-white transition hover:bg-cafe" :class="{ 'ml-auto sm:ml-0': true }" @click="salir">
      <LogOut class="size-4" />Salir
    </button>
  </header>
</template>
