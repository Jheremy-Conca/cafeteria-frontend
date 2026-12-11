<script setup lang="ts">
import { Ban, Receipt, ShoppingBag, Wallet } from 'lucide-vue-next';

definePageMeta({ layout: 'admin', middleware: 'admin' });

const dias = ref(7);
const { datos, error, cargando } = useMetricas(dias);

const PERIODOS = [
  { dias: 1, texto: 'Últimas 24 h' },
  { dias: 7, texto: '7 días' },
  { dias: 30, texto: '30 días' },
];

const kpis = computed(() => {
  const r = datos.value?.resumen;
  return [
    { texto: 'Ventas', valor: soles(r?.ventas ?? 0), icono: Wallet, fondo: 'bg-hoja text-white shadow-hoja/30' },
    { texto: 'Pedidos', valor: String(r?.pedidos ?? 0), icono: ShoppingBag, fondo: 'bg-naranja text-tinta shadow-naranja/30' },
    { texto: 'Ticket promedio', valor: soles(r?.ticketPromedio ?? 0), icono: Receipt, fondo: 'bg-tinta text-white shadow-tinta/30' },
    { texto: 'Cancelados', valor: String(r?.cancelados ?? 0), icono: Ban, fondo: 'bg-tomate text-white shadow-tomate/30' },
  ];
});

const diaCorto = (iso: string) => {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
};
const maxProducto = computed(() => Math.max(1, ...(datos.value?.topProductos.map((p) => p.cantidad) ?? [1])));
const colorEtapa = (razon: number) => (razon >= 1 ? '#d6246e' : razon >= 0.8 ? '#f08a24' : '#4c7a1f');
const COLOR_METODO: Record<string, string> = { caja: 'bg-tinta', yape: 'bg-tomate', plin: 'bg-hoja' };
const NOMBRE_METODO: Record<string, string> = { caja: 'Caja', yape: 'Yape', plin: 'Plin' };
</script>

<template>
  <main class="mx-auto max-w-6xl space-y-6 p-6">
    <div class="granos relative flex flex-wrap items-center gap-3 overflow-hidden rounded-3xl bg-linear-to-br from-tomate to-naranja p-6 text-white shadow-xl shadow-tomate/25">
      <div class="relative">
        <p class="text-xs font-bold uppercase tracking-wide text-white/80">Así va el local</p>
        <h1 class="titulo text-4xl">Resumen</h1>
      </div>
      <div class="relative ml-auto flex overflow-hidden rounded-xl bg-white text-sm text-tinta shadow-md">
        <button
          v-for="p in PERIODOS"
          :key="p.dias"
          class="px-3 py-1.5"
          :class="dias === p.dias ? 'bg-tinta font-bold text-white' : 'text-tinta/60 hover:bg-crema'"
          @click="dias = p.dias"
        >
          {{ p.texto }}
        </button>
      </div>
    </div>

    <p v-if="error" class="rounded-2xl bg-tomate/10 p-3 text-sm text-tomate">{{ error }}</p>
    <CargaCafe v-else-if="!datos && cargando" texto="Cargando el resumen" />

    <template v-if="datos">
      <!-- Alertas en vivo -->
      <section v-if="datos.alertas.length" class="rounded-3xl border border-tomate/20 bg-tomate/10 p-4">
        <h2 class="mb-2 font-black text-tomate">Pedidos atrasados ahora</h2>
        <ul class="space-y-1 text-sm">
          <li v-for="a in datos.alertas" :key="a.pedidoId" class="flex gap-2">
            <b>Mesa {{ a.mesa ?? '?' }}</b>
            <span>{{ a.etapa.toLowerCase() }}: lleva {{ a.minutos }} min (lo normal son {{ a.umbralMin }})</span>
          </li>
        </ul>
      </section>
      <UiAlert v-else variant="exito">Sin pedidos atrasados en este momento.</UiAlert>

      <!-- Indicadores -->
      <section class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="k in kpis" :key="k.texto" class="animate-entra rounded-3xl p-5 shadow-lg" :class="k.fondo">
          <span class="flex size-10 items-center justify-center rounded-2xl bg-white/20"><component :is="k.icono" class="size-5" /></span>
          <p class="mt-3 text-sm font-bold opacity-80">{{ k.texto }}</p>
          <p class="titulo text-3xl">{{ k.valor }}</p>
        </div>
      </section>

      <!-- Cuello de botella -->
      <section class="rounded-3xl bg-white p-5 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5">
        <h2 class="titulo flex items-center gap-2 text-lg"><span class="size-3 rounded-full bg-tomate" />¿Dónde se demora el servicio?</h2>
        <p v-if="datos.cuelloDeBotella" class="mt-2 rounded-2xl bg-naranja/20 p-3 text-sm">
          <b>{{ datos.cuelloDeBotella.nombre }}</b> es el cuello de botella: tarda en promedio
          {{ datos.cuelloDeBotella.promedioMin }} min (lo normal son {{ datos.cuelloDeBotella.umbralMin }}), y 1 de cada 10 pedidos pasa de
          {{ datos.cuelloDeBotella.p90Min }} min.
        </p>
        <p v-else class="mt-1 text-sm text-tinta/60">Todas las etapas están dentro de lo normal.</p>
        <div class="mt-3 h-52">
          <GraficoBarras
            horizontal
            :etiquetas="datos.etapas.map((e) => e.nombre)"
            :valores="datos.etapas.map((e) => e.promedioMin)"
            :colores="datos.etapas.map((e) => colorEtapa(e.razon))"
            :formato="(n) => `${n} min`"
          />
        </div>
        <p class="mt-2 text-xs text-tinta/60">Minutos promedio por etapa. En rosa, las que superan el tiempo esperado; en naranja, las que están por llegar a él.</p>
      </section>

      <div class="grid gap-6 lg:grid-cols-2">
        <section class="rounded-3xl bg-white p-5 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5">
          <h2 class="titulo flex items-center gap-2 text-lg"><span class="size-3 rounded-full bg-naranja" />Ventas por día</h2>
          <div class="mt-3 h-56">
            <GraficoBarras
              :etiquetas="datos.porDia.map((d) => diaCorto(d.dia))"
              color="#f08a24"
              :valores="datos.porDia.map((d) => d.ventas / 100)"
              :formato="(n) => soles(n * 100)"
            />
          </div>
        </section>
        <section class="rounded-3xl bg-white p-5 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5">
          <h2 class="titulo flex items-center gap-2 text-lg"><span class="size-3 rounded-full bg-hoja" />Pedidos por hora</h2>
          <div class="mt-3 h-56">
            <GraficoBarras
              :etiquetas="datos.porHora.map((h) => `${h.hora}h`)"
              color="#4c7a1f"
              :valores="datos.porHora.map((h) => h.pedidos)"
              :formato="(n) => `${n} pedidos`"
            />
          </div>
        </section>
      </div>

      <div class="grid gap-6 lg:grid-cols-2">
        <section class="rounded-3xl bg-white p-5 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5">
          <h2 class="titulo flex items-center gap-2 text-lg"><span class="size-3 rounded-full bg-tomate" />Lo más pedido</h2>
          <ul class="mt-3 space-y-2">
            <li v-for="p in datos.topProductos" :key="p.nombre" class="text-sm">
              <div class="flex">
                <span>{{ p.nombre }}</span>
                <span class="ml-auto text-tinta/60">{{ p.cantidad }} · {{ soles(p.monto) }}</span>
              </div>
              <div class="mt-1 h-2 rounded-full bg-tinta/5">
                <div class="h-2 rounded-full bg-tomate" :style="{ width: `${(p.cantidad / maxProducto) * 100}%` }" />
              </div>
            </li>
          </ul>
          <p v-if="!datos.topProductos.length" class="text-sm text-tinta/60">Aún no hay ventas en este periodo.</p>
        </section>
        <section class="rounded-3xl bg-white p-5 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5">
          <h2 class="titulo flex items-center gap-2 text-lg"><span class="size-3 rounded-full bg-naranja" />Cómo pagan</h2>
          <ul class="mt-3 space-y-2 text-sm">
            <li v-for="m in datos.metodosPago" :key="m.metodo" class="flex items-center gap-2 rounded-2xl bg-crema p-3">
              <span class="size-3 rounded-full" :class="COLOR_METODO[m.metodo] ?? 'bg-tinta'" />
              <span>{{ NOMBRE_METODO[m.metodo] ?? m.metodo }}</span>
              <span class="ml-auto font-bold">{{ soles(m.monto) }}</span>
            </li>
          </ul>
          <p v-if="!datos.metodosPago.length" class="text-sm text-tinta/60">Aún no hay pagos en este periodo.</p>
        </section>
      </div>
    </template>
  </main>
</template>
