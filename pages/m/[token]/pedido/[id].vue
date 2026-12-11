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

const { public: cfg } = useRuntimeConfig();
const pagado = computed(() => !!pedido.value?.payments.some((p) => p.estado === 'pagado'));
const porConfirmar = computed(() => pedido.value?.payments.find((p) => p.estado === 'pendiente' && p.metodo !== 'caja'));
const fallo = computed(() => !pagado.value && !porConfirmar.value && !!pedido.value?.payments.some((p) => p.estado === 'fallido'));
const metodo = ref<'yape' | 'plin' | null>(null);
const enviandoPago = ref(false);
const copiado = ref(false);

async function copiar() {
  try {
    await navigator.clipboard.writeText(cfg.yapeNumero);
    copiado.value = true;
    setTimeout(() => (copiado.value = false), 2000);
  } catch {
    /* si no se puede copiar, el número está a la vista */
  }
}

async function yaPague() {
  if (!metodo.value || enviandoPago.value) return;
  enviandoPago.value = true;
  try {
    pedido.value = await api<Pedido>(`/pedidos/${id}/pago-declarado`, { method: 'POST', body: { metodo: metodo.value } });
    metodo.value = null;
  } catch (e: any) {
    error.value = e?.data?.message ?? 'No pudimos registrar tu aviso. Avisa al mesero.';
  } finally {
    enviandoPago.value = false;
  }
}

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

      <p v-if="pagado" class="rounded-2xl bg-hoja p-4 text-sm font-bold text-white">Pagado. ¡Gracias!</p>
      <p v-else-if="porConfirmar" class="rounded-2xl bg-naranja p-4 text-sm font-bold">
        Recibimos tu aviso de pago por {{ porConfirmar.metodo === 'yape' ? 'Yape' : 'Plin' }}. El mesero lo está confirmando.
      </p>
      <section v-else-if="pedido.estado !== 'cancelado' && pedido.estado !== 'cerrado'" class="space-y-3 rounded-3xl bg-white p-4">
        <p v-if="fallo" class="rounded-2xl bg-tomate/10 p-3 text-sm text-tomate">
          No pudimos confirmar tu pago. Inténtalo otra vez o paga en caja.
        </p>
        <h2 class="titulo text-xl">¿Cómo quieres pagar?</h2>
        <div class="grid grid-cols-2 gap-2">
          <button
            class="rounded-2xl px-3 py-3 font-black transition active:scale-95"
            :class="metodo === 'yape' ? 'bg-[#6b1d8f] text-white' : 'bg-crema text-tinta ring-1 ring-tinta/10'"
            @click="metodo = 'yape'"
          >
            Yape
          </button>
          <button
            class="rounded-2xl px-3 py-3 font-black transition active:scale-95"
            :class="metodo === 'plin' ? 'bg-[#00a9b5] text-white' : 'bg-crema text-tinta ring-1 ring-tinta/10'"
            @click="metodo = 'plin'"
          >
            Plin
          </button>
        </div>
        <div v-if="metodo" class="space-y-3 rounded-2xl bg-crema p-4 text-center">
          <p class="text-sm">Abre {{ metodo === 'yape' ? 'Yape' : 'Plin' }} y envía <b>{{ soles(pedido.total) }}</b> a este número:</p>
          <p class="titulo text-3xl tracking-wider">{{ cfg.yapeNumero }}</p>
          <button class="rounded-full bg-white px-4 py-2 text-sm font-bold ring-1 ring-tinta/10 transition active:scale-95" @click="copiar">
            {{ copiado ? 'Copiado ✓' : 'Copiar número' }}
          </button>
          <p class="text-xs text-tinta/60">Cuando hayas enviado el dinero, toca el botón de abajo.</p>
          <button
            :disabled="enviandoPago"
            class="titulo w-full rounded-full bg-tomate p-3 text-white transition active:scale-95 disabled:opacity-50"
            @click="yaPague"
          >
            {{ enviandoPago ? 'Enviando…' : 'Ya pagué' }}
          </button>
        </div>
        <p class="text-center text-xs text-tinta/60">También puedes pagar en caja cuando quieras.</p>
      </section>

      <button v-if="pedido.estado === 'recibido'" class="text-sm font-bold text-tomate underline" @click="cancelar">Cancelar pedido</button>
      <NuxtLink :to="`/m/${token}`" class="titulo block rounded-full bg-naranja p-4 text-center">Pedir algo más</NuxtLink>
    </template>
  </main>
</template>
