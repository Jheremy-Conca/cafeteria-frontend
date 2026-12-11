<script setup lang="ts">
interface Producto {
  id: string;
  nombre: string;
  descripcion: string | null;
  foto_url: string | null;
  precio: number;
  agotado: boolean;
}
interface Categoria {
  id: string;
  nombre: string;
  products: Producto[];
}

const token = useRoute().params.token as string;
const carrito = useCarritoStore();
if (import.meta.client) carrito.usarMesa(token);

const { data: mesa, error: errorMesa } = await useAsyncData(`mesa-${token}`, () =>
  api<{ numero: number; zona: string | null }>(`/mesas/token/${encodeURIComponent(token)}`),
);
const { data: carta } = await useAsyncData('carta', () => api<Categoria[]>('/menu'));

const activa = ref<string | null>(null);
const visibles = computed(() =>
  (carta.value ?? []).filter((c) => !activa.value || c.id === activa.value),
);
</script>

<template>
  <main class="mx-auto max-w-md pb-24">
    <p v-if="errorMesa" class="p-6 text-center">Este QR no es válido. Pide ayuda al personal.</p>
    <template v-else>
      <header class="bg-amber-300 p-6">
        <p class="text-sm font-bold uppercase">Mesa {{ mesa?.numero }}</p>
        <h1 class="text-3xl font-black">Carta</h1>
      </header>

      <nav class="flex gap-2 overflow-x-auto p-3">
        <button
          class="whitespace-nowrap rounded-full px-4 py-1 text-sm font-bold"
          :class="!activa ? 'bg-stone-900 text-white' : 'bg-stone-200'"
          @click="activa = null"
        >
          Todo
        </button>
        <button
          v-for="c in carta"
          :key="c.id"
          class="whitespace-nowrap rounded-full px-4 py-1 text-sm font-bold"
          :class="activa === c.id ? 'bg-stone-900 text-white' : 'bg-stone-200'"
          @click="activa = c.id"
        >
          {{ c.nombre }}
        </button>
      </nav>

      <section v-for="c in visibles" :key="c.id" class="px-3 pb-4">
        <h2 class="mb-2 text-xl font-black">{{ c.nombre }}</h2>
        <ul class="space-y-2">
          <li v-for="p in c.products" :key="p.id" class="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
            <img v-if="p.foto_url" :src="p.foto_url" :alt="p.nombre" class="size-16 rounded-lg object-cover" />
            <div class="flex-1">
              <p class="font-bold">{{ p.nombre }}</p>
              <p v-if="p.descripcion" class="text-xs text-stone-500">{{ p.descripcion }}</p>
              <p class="text-sm">{{ soles(p.precio) }}</p>
            </div>
            <button
              :disabled="p.agotado"
              class="rounded-full bg-stone-900 px-3 py-1 text-sm text-white disabled:bg-stone-300"
              @click="carrito.agregar({ productoId: p.id, nombre: p.nombre, precio: p.precio })"
            >
              {{ p.agotado ? 'Agotado' : 'Agregar' }}
            </button>
          </li>
        </ul>
      </section>

      <NuxtLink
        v-if="carrito.ultimoPedidoId && !carrito.lineas.length"
        :to="`/m/${token}/pedido/${carrito.ultimoPedidoId}`"
        class="mx-3 mb-3 block rounded-xl bg-emerald-200 p-3 text-center font-bold"
      >
        Ver el estado de tu pedido
      </NuxtLink>
      <NuxtLink
        v-if="carrito.lineas.length"
        :to="`/m/${token}/carrito`"
        class="fixed inset-x-0 bottom-0 bg-stone-900 p-4 text-white"
      >
        <div class="mx-auto flex max-w-md items-center justify-between font-bold">
          <span>Ver pedido · {{ carrito.cantidad }} productos</span>
          <span>{{ soles(carrito.total) }}</span>
        </div>
      </NuxtLink>
    </template>
  </main>
</template>
