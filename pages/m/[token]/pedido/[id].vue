<script setup lang="ts">
interface Pedido {
  id: string;
  estado: string;
  total: number;
  order_items: { cantidad: number; products: { nombre: string } | null }[];
  payments: { estado: string; metodo: string }[];
}

const { token, id } = useRoute().params as { token: string; id: string };
const pedido = ref<Pedido | null>(null);
const error = ref('');
let reloj: ReturnType<typeof setInterval>;

async function cargar() {
  try {
    pedido.value = await api<Pedido>(`/pedidos/${id}`);
    error.value = '';
  } catch {
    error.value = navigator.onLine ? 'No encontramos tu pedido' : 'Sin internet, reintentando…';
  }
}

async function cancelar() {
  if (!confirm('¿Cancelar tu pedido?')) return;
  try {
    pedido.value = await api<Pedido>(`/pedidos/${id}/cancelar`, { method: 'POST' });
  } catch (e: any) {
    error.value = e?.data?.message ?? 'No se pudo cancelar';
  }
}

onMounted(() => {
  cargar();
  reloj = setInterval(cargar, 5000);
});
onBeforeUnmount(() => clearInterval(reloj));

const PASOS = ['recibido', 'confirmado', 'en_preparacion', 'listo', 'servido'];
const paso = computed(() => PASOS.indexOf(pedido.value?.estado ?? ''));
</script>

<template>
  <main class="mx-auto max-w-md space-y-4 p-4">
    <p v-if="error" class="rounded bg-amber-200 p-2 text-sm font-bold">{{ error }}</p>
    <template v-if="pedido">
      <section class="rounded-xl bg-amber-300 p-6">
        <p class="text-sm font-bold uppercase">Tu pedido</p>
        <h1 class="text-3xl font-black">{{ ETIQUETA_ESTADO[pedido.estado] }}</h1>
        <ol v-if="paso >= 0" class="mt-3 flex gap-1">
          <li v-for="(p, i) in PASOS" :key="p" class="h-2 flex-1 rounded-full" :class="i <= paso ? 'bg-stone-900' : 'bg-stone-900/20'" />
        </ol>
      </section>
      <ul class="divide-y rounded-xl bg-white">
        <li v-for="(i, n) in pedido.order_items" :key="n" class="p-3">{{ i.cantidad }} × {{ i.products?.nombre }}</li>
        <li class="flex justify-between p-3 font-black"><span>Total</span><span>{{ soles(pedido.total) }}</span></li>
      </ul>
      <p class="text-sm text-stone-600">
        {{ pedido.payments.some((p) => p.estado === 'pagado') ? 'Pagado' : 'Paga en caja cuando quieras.' }}
      </p>
      <button v-if="pedido.estado === 'recibido'" class="text-sm text-red-600 underline" @click="cancelar">Cancelar pedido</button>
      <NuxtLink :to="`/m/${token}`" class="block text-sm underline">Pedir algo más</NuxtLink>
    </template>
  </main>
</template>
