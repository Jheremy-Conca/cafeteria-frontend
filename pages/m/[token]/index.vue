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
const { public: cfg } = useRuntimeConfig();
if (import.meta.client) carrito.usarMesa(token);

const { data: mesa, error: errorMesa } = await useAsyncData(`mesa-${token}`, () =>
  api<{ numero: number; zona: string | null }>(`/mesas/token/${encodeURIComponent(token)}`),
);
const { data: carta } = await useAsyncData('carta', () => api<Categoria[]>('/menu'));

const activa = ref<string | null>(null);
const visibles = computed(() =>
  (carta.value ?? []).map((c, i) => ({ ...c, tono: tonoDe(i) })).filter((c) => !activa.value || c.id === activa.value),
);
const pastillas = computed(() => (carta.value ?? []).map((c, i) => ({ id: c.id, nombre: c.nombre, tono: tonoDe(i) })));
const enCarrito = (id: string) => carrito.lineas.find((l) => l.productoId === id)?.cantidad ?? 0;
</script>

<template>
  <main class="mx-auto max-w-md pb-28">
    <p v-if="errorMesa" class="p-6 text-center">Este QR no es válido. Pide ayuda al personal.</p>
    <template v-else>
      <header class="sticky top-0 z-20 flex items-center justify-between bg-crema/90 px-4 py-3 backdrop-blur">
        <span class="flex items-center gap-2">
          <TazaCafe class="size-9 text-tinta" />
          <span class="titulo text-xl">{{ cfg.nombreLocal }}</span>
        </span>
        <span class="titulo rounded-2xl bg-tinta px-3 py-2 text-center text-xs text-crema shadow-md shadow-tinta/20">
          Mesa<br /><span class="text-xl text-naranja">{{ mesa?.numero }}</span>
        </span>
      </header>

      <div class="px-4 pt-1"><LlamarMesero :token="token" /></div>

      <!-- Club -->
      <section class="granos relative mx-4 mt-3 animate-entra overflow-hidden rounded-3xl bg-linear-to-br from-hoja to-[#3f5c27] p-5 text-white shadow-lg shadow-hoja/25">
        <p class="text-xs font-bold uppercase opacity-80">Club de visitas</p>
        <h2 class="titulo mt-1 text-4xl">Súmate<br />al club</h2>
        <p class="mt-2 text-sm opacity-90">Deja tu correo al pedir y te avisamos de ofertas para volver.</p>
        <NuxtLink
          :to="`/m/${token}/carrito`"
          class="mt-4 inline-block rounded-full bg-white px-4 py-2 text-sm font-bold text-hoja transition active:scale-95"
        >
          Sumarme al pedir
        </NuxtLink>
      </section>

      <h2 class="titulo mx-4 mb-3 mt-8 text-3xl">Para pedir</h2>

      <nav class="flex gap-2 overflow-x-auto px-4 pb-3">
        <button
          class="whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold shadow-sm transition active:scale-95"
          :class="!activa ? 'bg-tinta text-white' : 'bg-white text-tinta'"
          @click="activa = null"
        >
          Todo
        </button>
        <button
          v-for="c in pastillas"
          :key="c.id"
          class="whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold shadow-sm transition active:scale-95"
          :class="activa === c.id ? c.tono.pastilla : 'bg-white text-tinta'"
          @click="activa = c.id"
        >
          {{ c.nombre }}
        </button>
      </nav>

      <div v-if="!carta" class="grid grid-cols-2 gap-3 px-4">
        <UiSkeleton v-for="n in 4" :key="n" class="h-52 rounded-3xl" />
      </div>
      <p v-else-if="!carta.length" class="mx-4 rounded-3xl bg-white p-6 text-center text-sm text-tinta/60">
        La carta se está preparando. Pide ayuda al personal.
      </p>

      <section v-for="c in visibles" :key="c.id" class="px-4 pb-4">
        <h3 class="titulo mb-3 mt-4 text-xl">{{ c.nombre }}</h3>
        <ul class="grid grid-cols-2 gap-3">
          <li v-for="p in c.products" :key="p.id" class="flex animate-entra flex-col rounded-3xl p-3 shadow-md shadow-tinta/15 transition hover:-translate-y-0.5" :class="[c.tono.fondo, c.tono.texto, p.agotado && 'opacity-50']">
            <div class="mx-auto size-24 overflow-hidden rounded-full bg-white/25">
              <img v-if="p.foto_url" :src="p.foto_url" :alt="p.nombre" class="size-full object-cover" />
              <span v-else class="titulo flex size-full items-center justify-center text-4xl opacity-60">{{ p.nombre.charAt(0) }}</span>
            </div>
            <h4 class="titulo mt-3 text-base">{{ p.nombre }}</h4>
            <p v-if="p.descripcion" class="mt-1 text-xs opacity-80">{{ p.descripcion }}</p>
            <div class="mt-auto flex items-end justify-between pt-3">
              <span class="text-sm font-bold">{{ soles(p.precio) }}</span>
              <button
                :disabled="p.agotado"
                :aria-label="`Agregar ${p.nombre}`"
                class="relative flex size-9 items-center justify-center rounded-full text-xl font-black shadow transition active:scale-90 disabled:opacity-60"
                :class="c.tono.boton"
                @click="carrito.agregar({ productoId: p.id, nombre: p.nombre, precio: p.precio })"
              >
                {{ p.agotado ? '×' : '+' }}
                <span
                  v-if="enCarrito(p.id)"
                  class="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-tinta text-[11px] text-white"
                >
                  {{ enCarrito(p.id) }}
                </span>
              </button>
            </div>
          </li>
        </ul>
      </section>

      <NuxtLink
        v-if="carrito.ultimoPedidoId && !carrito.lineas.length"
        :to="`/m/${token}/pedido/${carrito.ultimoPedidoId}`"
        class="titulo mx-4 mb-3 block rounded-3xl bg-tinta p-4 text-center text-white"
      >
        Ver el estado de tu pedido
      </NuxtLink>
      <NuxtLink v-if="carrito.lineas.length" :to="`/m/${token}/carrito`" class="fixed inset-x-0 bottom-0 p-3">
        <div class="mx-auto flex max-w-md items-center justify-between rounded-full bg-naranja px-5 py-4 font-black text-tinta shadow-lg">
          <span class="titulo text-base">Ver pedido · {{ carrito.cantidad }}</span>
          <span>{{ soles(carrito.total) }}</span>
        </div>
      </NuxtLink>
    </template>
  </main>
</template>
