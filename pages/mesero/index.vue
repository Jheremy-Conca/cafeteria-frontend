<script setup lang="ts">
definePageMeta({ middleware: 'personal' });
const { pedidos, sinConexion, error, ocupados, cargando, cambiar, cobrarEnCaja, confirmarPago, rechazarPago } = usePedidosEnVivo();

const pagado = (p: PedidoStaff) => p.payments.some((x) => x.estado === 'pagado');
const porConfirmar = (p: PedidoStaff) => p.payments.find((x) => x.estado === 'pendiente' && x.metodo !== 'caja');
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
    <CabeceraPersonal titulo="Mis mesas" />
    <AvisosMesa />
    <CanjeClub />
    <p v-if="sinConexion" class="rounded-2xl bg-naranja/25 p-2 text-sm font-bold">Sin conexión: los datos pueden estar desactualizados.</p>
    <p v-if="error" class="rounded-2xl bg-tomate/10 p-2 text-sm text-tomate">{{ error }}</p>
    <CargaCafe v-if="cargando" texto="Buscando pedidos" />
    <p v-else-if="!pedidos.length" class="text-tinta/60">No hay pedidos abiertos.</p>

    <article v-for="p in pedidos" :key="p.id" class="rounded-3xl bg-white p-4 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5">
      <div class="flex items-center gap-2">
        <h2 class="text-lg font-black">Mesa {{ p.tables?.numero }}</h2>
        <span class="rounded-full bg-tinta/10 px-2 text-xs font-bold">{{ ETIQUETA_ESTADO[p.estado] }}</span>
        <span class="ml-auto text-xs text-tinta/60">hace {{ minutosDesde(p.creado) }} min</span>
      </div>
      <ul class="my-2 text-sm">
        <li v-for="i in p.order_items" :key="i.id">{{ i.cantidad }} × {{ i.products?.nombre }}</li>
      </ul>
      <p v-if="p.nota" class="mb-2 text-sm italic">“{{ p.nota }}”</p>
      <div v-if="!pagado(p) && porConfirmar(p)" class="mb-2 rounded-2xl bg-naranja/25 p-3 text-sm">
        <p class="font-bold">
          Dice que pagó {{ soles(p.total) }} por {{ porConfirmar(p)!.metodo === 'yape' ? 'Yape' : 'Plin' }}. Revisa que el dinero llegó a tu celular.
        </p>
        <div class="mt-2 flex gap-2">
          <button :disabled="ocupados.includes(p.id)" class="rounded-xl bg-hoja px-3 py-1 font-bold text-white transition active:scale-95 disabled:opacity-40" @click="confirmarPago(p.id)">Sí llegó</button>
          <button :disabled="ocupados.includes(p.id)" class="rounded-xl bg-white px-3 py-1 text-tomate ring-1 ring-tinta/10 transition active:scale-95 disabled:opacity-40" @click="rechazarPago(p.id)">No llegó</button>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <span class="font-bold">{{ soles(p.total) }}</span>
        <span class="text-xs" :class="pagado(p) ? 'text-hoja' : 'text-tinta/60'">{{ pagado(p) ? 'Pagado' : 'Sin pagar' }}</span>
        <button v-if="!pagado(p)" :disabled="ocupados.includes(p.id)" class="ml-auto rounded-xl border-0 bg-crema ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja px-3 py-1 text-sm" @click="cobrarEnCaja(p.id)">Cobrar en caja</button>
        <button
          v-if="SIGUIENTE[p.estado]"
          class="rounded-xl bg-tinta font-bold shadow-md transition hover:bg-cafe active:scale-95 px-3 py-1 text-sm text-white disabled:opacity-40"
          :class="{ 'ml-auto': pagado(p) }"
          :disabled="ocupados.includes(p.id) || (p.estado === 'servido' && !pagado(p))"
          @click="cambiar(p.id, SIGUIENTE[p.estado]!.estado)"
        >
          {{ SIGUIENTE[p.estado]!.texto }}
        </button>
        <button v-if="cancelable(p.estado)" class="text-sm text-tomate" @click="cancelar(p.id)">
          Cancelar
        </button>
      </div>
    </article>
  </main>
</template>
