<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' });

const dias = ref(7);
const { datos, error, cargando } = useMetricas(dias);

const PERIODOS = [
  { dias: 1, texto: 'Últimas 24 h' },
  { dias: 7, texto: '7 días' },
  { dias: 30, texto: '30 días' },
];

const diaCorto = (iso: string) => {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
};
const maxProducto = computed(() => Math.max(1, ...(datos.value?.topProductos.map((p) => p.cantidad) ?? [1])));
const colorEtapa = (razon: number) => (razon >= 1 ? '#b91c1c' : razon >= 0.8 ? '#d97706' : '#57534e');
const NOMBRE_METODO: Record<string, string> = { caja: 'Caja', yape: 'Yape', plin: 'Plin' };
</script>

<template>
  <main class="mx-auto max-w-6xl space-y-6 p-6">
    <div class="flex flex-wrap items-center gap-3">
      <h1 class="text-2xl font-black">Resumen</h1>
      <div class="ml-auto flex overflow-hidden rounded-lg border bg-white text-sm">
        <button
          v-for="p in PERIODOS"
          :key="p.dias"
          class="px-3 py-1.5"
          :class="dias === p.dias ? 'bg-stone-900 font-bold text-white' : 'text-stone-600 hover:bg-stone-100'"
          @click="dias = p.dias"
        >
          {{ p.texto }}
        </button>
      </div>
    </div>

    <p v-if="error" class="rounded bg-red-100 p-3 text-sm text-red-700">{{ error }}</p>
    <p v-else-if="!datos && cargando" class="text-stone-500">Cargando…</p>

    <template v-if="datos">
      <!-- Alertas en vivo -->
      <section v-if="datos.alertas.length" class="rounded-xl border border-red-200 bg-red-50 p-4">
        <h2 class="mb-2 font-black text-red-800">Pedidos atrasados ahora</h2>
        <ul class="space-y-1 text-sm">
          <li v-for="a in datos.alertas" :key="a.pedidoId" class="flex gap-2">
            <b>Mesa {{ a.mesa ?? '?' }}</b>
            <span>{{ a.etapa.toLowerCase() }}: lleva {{ a.minutos }} min (lo normal son {{ a.umbralMin }})</span>
          </li>
        </ul>
      </section>
      <p v-else class="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">Sin pedidos atrasados en este momento.</p>

      <!-- Indicadores -->
      <section class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-xl bg-white p-4 shadow-sm">
          <p class="text-sm text-stone-500">Ventas</p>
          <p class="text-3xl font-black">{{ soles(datos.resumen.ventas) }}</p>
        </div>
        <div class="rounded-xl bg-white p-4 shadow-sm">
          <p class="text-sm text-stone-500">Pedidos</p>
          <p class="text-3xl font-black">{{ datos.resumen.pedidos }}</p>
        </div>
        <div class="rounded-xl bg-white p-4 shadow-sm">
          <p class="text-sm text-stone-500">Ticket promedio</p>
          <p class="text-3xl font-black">{{ soles(datos.resumen.ticketPromedio) }}</p>
        </div>
        <div class="rounded-xl bg-white p-4 shadow-sm">
          <p class="text-sm text-stone-500">Cancelados</p>
          <p class="text-3xl font-black">{{ datos.resumen.cancelados }}</p>
        </div>
      </section>

      <!-- Cuello de botella -->
      <section class="rounded-xl bg-white p-5 shadow-sm">
        <h2 class="font-black">¿Dónde se demora el servicio?</h2>
        <p v-if="datos.cuelloDeBotella" class="mt-1 rounded bg-amber-100 p-2 text-sm">
          <b>{{ datos.cuelloDeBotella.nombre }}</b> es el cuello de botella: tarda en promedio
          {{ datos.cuelloDeBotella.promedioMin }} min (lo normal son {{ datos.cuelloDeBotella.umbralMin }}), y 1 de cada 10 pedidos pasa de
          {{ datos.cuelloDeBotella.p90Min }} min.
        </p>
        <p v-else class="mt-1 text-sm text-stone-500">Todas las etapas están dentro de lo normal.</p>
        <div class="mt-3 h-52">
          <GraficoBarras
            horizontal
            :etiquetas="datos.etapas.map((e) => e.nombre)"
            :valores="datos.etapas.map((e) => e.promedioMin)"
            :colores="datos.etapas.map((e) => colorEtapa(e.razon))"
            :formato="(n) => `${n} min`"
          />
        </div>
        <p class="mt-2 text-xs text-stone-500">Minutos promedio por etapa. En rojo, las que superan el tiempo esperado.</p>
      </section>

      <div class="grid gap-6 lg:grid-cols-2">
        <section class="rounded-xl bg-white p-5 shadow-sm">
          <h2 class="font-black">Ventas por día</h2>
          <div class="mt-3 h-56">
            <GraficoBarras
              :etiquetas="datos.porDia.map((d) => diaCorto(d.dia))"
              :valores="datos.porDia.map((d) => d.ventas / 100)"
              :formato="(n) => soles(n * 100)"
            />
          </div>
        </section>
        <section class="rounded-xl bg-white p-5 shadow-sm">
          <h2 class="font-black">Pedidos por hora</h2>
          <div class="mt-3 h-56">
            <GraficoBarras
              :etiquetas="datos.porHora.map((h) => `${h.hora}h`)"
              :valores="datos.porHora.map((h) => h.pedidos)"
              :formato="(n) => `${n} pedidos`"
            />
          </div>
        </section>
      </div>

      <div class="grid gap-6 lg:grid-cols-2">
        <section class="rounded-xl bg-white p-5 shadow-sm">
          <h2 class="font-black">Lo más pedido</h2>
          <ul class="mt-3 space-y-2">
            <li v-for="p in datos.topProductos" :key="p.nombre" class="text-sm">
              <div class="flex">
                <span>{{ p.nombre }}</span>
                <span class="ml-auto text-stone-500">{{ p.cantidad }} · {{ soles(p.monto) }}</span>
              </div>
              <div class="mt-1 h-1.5 rounded bg-stone-100">
                <div class="h-1.5 rounded bg-amber-700" :style="{ width: `${(p.cantidad / maxProducto) * 100}%` }" />
              </div>
            </li>
          </ul>
          <p v-if="!datos.topProductos.length" class="text-sm text-stone-500">Aún no hay ventas en este periodo.</p>
        </section>
        <section class="rounded-xl bg-white p-5 shadow-sm">
          <h2 class="font-black">Cómo pagan</h2>
          <ul class="mt-3 space-y-2 text-sm">
            <li v-for="m in datos.metodosPago" :key="m.metodo" class="flex">
              <span>{{ NOMBRE_METODO[m.metodo] ?? m.metodo }}</span>
              <span class="ml-auto font-bold">{{ soles(m.monto) }}</span>
            </li>
          </ul>
          <p v-if="!datos.metodosPago.length" class="text-sm text-stone-500">Aún no hay pagos en este periodo.</p>
        </section>
      </div>
    </template>
  </main>
</template>
