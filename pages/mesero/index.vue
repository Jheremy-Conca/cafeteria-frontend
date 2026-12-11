<script setup lang="ts">
definePageMeta({ middleware: 'personal' });
const { pedidos, sinConexion, error, cambiar, cobrarEnCaja } = usePedidosEnVivo();

const pagado = (p: PedidoStaff) => p.payments.some((x) => x.estado === 'pagado');
const SIGUIENTE: Record<string, { estado: string; texto: string } | undefined> = {
  recibido: { estado: 'confirmado', texto: 'Confirmar' },
  listo: { estado: 'servido', texto: 'Servir' },
  servido: { estado: 'cerrado', texto: 'Cerrar cuenta' },
};
const cancelar = (id: string) => {
  if (window.confirm('¿Cancelar el pedido?')) cambiar(id, 'cancelado');
};
const cancelable = (e: string) => ['recibido', 'confirmado', 'en_preparacion'].includes(e);
</script>

<template>
  <main class="mx-auto max-w-3xl space-y-3 p-4">
    <h1 class="text-2xl font-black">Mis mesas</h1>
    <p v-if="sinConexion" class="rounded bg-amber-200 p-2 text-sm font-bold">Sin conexión: los datos pueden estar desactualizados.</p>
    <p v-if="error" class="rounded bg-red-100 p-2 text-sm text-red-700">{{ error }}</p>
    <p v-if="!pedidos.length" class="text-stone-500">No hay pedidos abiertos.</p>

    <article v-for="p in pedidos" :key="p.id" class="rounded-xl bg-white p-4 shadow-sm">
      <div class="flex items-center gap-2">
        <h2 class="text-lg font-black">Mesa {{ p.tables?.numero }}</h2>
        <span class="rounded-full bg-stone-200 px-2 text-xs font-bold">{{ ETIQUETA_ESTADO[p.estado] }}</span>
        <span class="ml-auto text-xs text-stone-500">hace {{ minutosDesde(p.creado) }} min</span>
      </div>
      <ul class="my-2 text-sm">
        <li v-for="i in p.order_items" :key="i.id">{{ i.cantidad }} × {{ i.products?.nombre }}</li>
      </ul>
      <p v-if="p.nota" class="mb-2 text-sm italic">“{{ p.nota }}”</p>
      <div class="flex flex-wrap items-center gap-2">
        <span class="font-bold">{{ soles(p.total) }}</span>
        <span class="text-xs" :class="pagado(p) ? 'text-emerald-600' : 'text-stone-500'">{{ pagado(p) ? 'Pagado' : 'Sin pagar' }}</span>
        <button v-if="!pagado(p)" class="ml-auto rounded border px-3 py-1 text-sm" @click="cobrarEnCaja(p.id)">Cobrar en caja</button>
        <button
          v-if="SIGUIENTE[p.estado]"
          class="rounded bg-stone-900 px-3 py-1 text-sm text-white disabled:opacity-40"
          :class="{ 'ml-auto': pagado(p) }"
          :disabled="p.estado === 'servido' && !pagado(p)"
          @click="cambiar(p.id, SIGUIENTE[p.estado]!.estado)"
        >
          {{ SIGUIENTE[p.estado]!.texto }}
        </button>
        <button v-if="cancelable(p.estado)" class="text-sm text-red-600" @click="cancelar(p.id)">
          Cancelar
        </button>
      </div>
    </article>
  </main>
</template>
