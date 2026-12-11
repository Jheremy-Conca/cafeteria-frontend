<script setup lang="ts">
import { BarChart3, BookOpen, Heart, LogOut, QrCode, Users } from 'lucide-vue-next';

const { public: cfg } = useRuntimeConfig();
const ruta = useRoute();
const enlaces = [
  { a: '/admin', texto: 'Resumen', icono: BarChart3 },
  { a: '/admin/carta', texto: 'Carta', icono: BookOpen },
  { a: '/admin/mesas', texto: 'Mesas y QR', icono: QrCode },
  { a: '/admin/club', texto: 'Club', icono: Heart },
  { a: '/admin/personal', texto: 'Personal', icono: Users },
];
const activo = (a: string) => (a === '/admin' ? ruta.path === '/admin' : ruta.path.startsWith(a));

async function salir() {
  await useSupabase().auth.signOut();
  await navigateTo('/login');
}
</script>

<template>
  <div class="min-h-screen bg-crema">
    <header class="sticky top-0 z-30 bg-tinta text-crema shadow-lg shadow-tinta/20">
      <div class="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <NuxtLink to="/admin" class="flex items-center gap-2">
          <TazaCafe class="size-8 text-naranja" />
          <span class="titulo hidden text-lg sm:block">{{ cfg.nombreLocal }}</span>
        </NuxtLink>
        <nav class="flex flex-1 gap-1 overflow-x-auto">
          <NuxtLink
            v-for="e in enlaces"
            :key="e.a"
            :to="e.a"
            class="flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-bold transition"
            :class="activo(e.a) ? 'bg-naranja text-tinta shadow-lg shadow-naranja/30' : 'text-crema/70 hover:bg-white/10 hover:text-crema'"
          >
            <component :is="e.icono" class="size-4" />
            {{ e.texto }}
          </NuxtLink>
        </nav>
        <button class="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-crema/70 transition hover:bg-white/10 hover:text-crema" @click="salir">
          <LogOut class="size-4" /><span class="hidden sm:inline">Salir</span>
        </button>
      </div>
    <div class="h-1.5 bg-linear-to-r from-tomate via-naranja to-hoja" />
    </header>
    <slot />
  </div>
</template>
