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

const TITULO: Record<string, string> = {
  recibido: 'Recibimos tu pedido',
  confirmado: 'Pedido confirmado',
  en_preparacion: 'Lo estamos preparando',
  listo: 'Va para tu mesa',
  servido: '¡Buen provecho!',
  cerrado: 'Gracias por venir',
  cancelado: 'Se canceló',
};

const PASOS = ['recibido', 'confirmado', 'en_preparacion', 'listo', 'servido'];
const paso = computed(() => PASOS.indexOf(pedido.value?.estado ?? ''));
</script>

<template>
  <main class="mx-auto max-w-md space-y-4 p-4">
    <h1 class="titulo text-5xl">Tu <span class="text-tomate">pedido</span></h1>
    <p v-if="error" class="rounded-2xl bg-naranja p-3 text-sm font-bold">{{ error }}</p>
    <template v-if="pedido">
      <section class="rounded-3xl bg-tinta p-6 text-white">
        <h2 class="titulo text-4xl" :class="pedido.estado === 'cancelado' ? 'text-tomate' : ''">{{ TITULO[pedido.estado] }}</h2>
        <ol v-if="paso >= 0" class="mt-5 flex gap-1.5">
          <li v-for="(p, i) in PASOS" :key="p" class="h-2 flex-1 rounded-full" :class="i <= paso ? 'bg-naranja' : 'bg-white/20'" />
        </ol>
        <p v-if="paso >= 0" class="mt-2 text-sm opacity-80">{{ ETIQUETA_ESTADO[pedido.estado] }}</p>
      </section>

      <ul class="space-y-2 rounded-3xl bg-white p-4">
        <li v-for="(i, n) in pedido.order_items" :key="n" class="flex gap-2">
          <b>{{ i.cantidad }}×</b> {{ i.products?.nombre }}
        </li>
        <li class="titulo flex justify-between border-t pt-3 text-lg"><span>Total</span><span>{{ soles(pedido.total) }}</span></li>
      </ul>

      <p class="rounded-2xl bg-tomate p-4 text-sm font-bold text-white">
        {{ pedido.payments.some((p) => p.estado === 'pagado') ? 'Pagado. ¡Gracias!' : 'Paga en caja cuando quieras.' }}
      </p>

      <button v-if="pedido.estado === 'recibido'" class="text-sm font-bold text-tomate underline" @click="cancelar">Cancelar pedido</button>
      <NuxtLink :to="`/m/${token}`" class="titulo block rounded-full bg-naranja p-4 text-center">Pedir algo más</NuxtLink>
    </template>
  </main>
</template>
