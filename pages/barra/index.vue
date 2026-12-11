<script setup lang="ts">
definePageMeta({ middleware: 'personal' });
const { pedidos, sinConexion, error, cambiar } = usePedidosEnVivo();

const cola = computed(() =>
  pedidos.value
    .filter((p) => ['confirmado', 'en_preparacion'].includes(p.estado))
    .sort((a, b) => a.creado.localeCompare(b.creado)),
);
</script>

<template>
  <main class="space-y-3 p-4">
    <h1 class="text-2xl font-black">Cola de preparación</h1>
    <p v-if="sinConexion" class="rounded bg-amber-200 p-2 text-sm font-bold">Sin conexión: los datos pueden estar desactualizados.</p>
    <p v-if="error" class="rounded bg-red-100 p-2 text-sm text-red-700">{{ error }}</p>
    <p v-if="!cola.length" class="text-stone-500">Nada por preparar.</p>

    <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <article
        v-for="p in cola"
        :key="p.id"
        class="rounded-xl p-4 shadow-sm"
        :class="p.estado === 'en_preparacion' ? 'bg-amber-100' : 'bg-white'"
      >
        <div class="flex items-center">
          <h2 class="text-xl font-black">Mesa {{ p.tables?.numero }}</h2>
          <span class="ml-auto text-sm text-stone-600">{{ minutosDesde(p.creado) }} min</span>
        </div>
        <ul class="my-2">
          <li v-for="i in p.order_items" :key="i.id" class="flex gap-2">
            <b>{{ i.cantidad }}×</b> {{ i.products?.nombre }}
            <span class="ml-auto text-xs uppercase text-stone-500">{{ i.products?.destino }}</span>
          </li>
        </ul>
        <p v-if="p.nota" class="mb-2 text-sm italic">“{{ p.nota }}”</p>
        <button
          class="w-full rounded bg-stone-900 p-2 text-white"
          @click="cambiar(p.id, p.estado === 'confirmado' ? 'en_preparacion' : 'listo')"
        >
          {{ p.estado === 'confirmado' ? 'Empezar' : 'Marcar listo' }}
        </button>
      </article>
    </div>
  </main>
</template>
