<script setup lang="ts">
definePageMeta({ middleware: 'personal' });
const { pedidos, sinConexion, error, ocupados, cargando, cambiar } = usePedidosEnVivo();

const cola = computed(() =>
  pedidos.value
    .filter((p) => ['confirmado', 'en_preparacion'].includes(p.estado))
    .sort((a, b) => a.creado.localeCompare(b.creado)),
);
</script>

<template>
  <main class="space-y-3 p-4">
    <CabeceraPersonal titulo="Cola de preparación" />
    <p v-if="sinConexion" class="rounded-2xl bg-naranja/25 p-2 text-sm font-bold">Sin conexión: los datos pueden estar desactualizados.</p>
    <p v-if="error" class="rounded-2xl bg-tomate/10 p-2 text-sm text-tomate">{{ error }}</p>
    <CargaCafe v-if="cargando" texto="Buscando pedidos" />
    <p v-else-if="!cola.length" class="text-tinta/60">Nada por preparar.</p>

    <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <article
        v-for="p in cola"
        :key="p.id"
        class="rounded-3xl p-4 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5"
        :class="p.estado === 'en_preparacion' ? 'bg-naranja/20' : 'bg-white'"
      >
        <div class="flex items-center">
          <h2 class="text-xl font-black">Mesa {{ p.tables?.numero }}</h2>
          <span class="ml-auto text-sm text-tinta/60">{{ minutosDesde(p.creado) }} min</span>
        </div>
        <ul class="my-2">
          <li v-for="i in p.order_items" :key="i.id" class="flex gap-2">
            <b>{{ i.cantidad }}×</b> {{ i.products?.nombre }}
            <span class="ml-auto text-xs uppercase text-tinta/60">{{ i.products?.destino }}</span>
          </li>
        </ul>
        <p v-if="p.nota" class="mb-2 text-sm italic">“{{ p.nota }}”</p>
        <button
          :disabled="ocupados.includes(p.id)"
          class="w-full rounded-xl bg-tinta font-bold shadow-md transition hover:bg-cafe active:scale-95 p-2 text-white disabled:opacity-40"
          @click="cambiar(p.id, p.estado === 'confirmado' ? 'en_preparacion' : 'listo')"
        >
          {{ p.estado === 'confirmado' ? 'Empezar' : 'Marcar listo' }}
        </button>
      </article>
    </div>
  </main>
</template>
