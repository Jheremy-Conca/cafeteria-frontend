<script setup lang="ts">
import { campanaSchema } from '~/shared';

definePageMeta({ layout: 'admin', middleware: 'admin' });

interface Campana {
  id: string;
  nombre: string;
  dias_inactivo: number;
  asunto: string;
  oferta: string;
  activa: boolean;
}
interface ClienteClub {
  id: string;
  nombre: string;
  correo: string | null;
  aceptaOfertas: boolean;
  baja: boolean;
  ultimoPedido: string | null;
  visitas: number;
}
interface Vista {
  total: number;
  limite: number;
  clientes: { id: string; nombre: string; correo: string; ultimoPedido: string }[];
}

const campanas = ref<Campana[]>([]);
const clientes = ref<ClienteClub[]>([]);
const error = ref('');
const cargando = ref(true);
const aviso = ref('');
const vistas = ref<Record<string, Vista>>({});
const enviando = ref('');

const nueva = reactive({ nombre: '', diasInactivo: 21, asunto: '', oferta: '' });
const codigo = ref('');
const canje = ref<{ ok: boolean; texto: string } | null>(null);

const mensaje = (e: any) => {
  const m = e?.data?.message;
  return (Array.isArray(m) ? m.join(', ') : typeof m === 'string' ? m : m && JSON.stringify(m)) ?? e?.message ?? 'Error';
};

async function cargar() {
  try {
    try {
      [campanas.value, clientes.value] = await Promise.all([
        api<Campana[]>('/campanas', { auth: true }),
        api<ClienteClub[]>('/club/clientes', { auth: true }),
      ]);
    } catch (e) {
      error.value = mensaje(e);
    }
  } finally {
    cargando.value = false;
  }
}
onMounted(cargar);

const resumen = computed(() => ({
  total: clientes.value.length,
  conConsentimiento: clientes.value.filter((c) => c.aceptaOfertas && !c.baja).length,
  bajas: clientes.value.filter((c) => c.baja).length,
}));

async function crear() {
  error.value = '';
  const r = campanaSchema.safeParse({ ...nueva, activa: true });
  if (!r.success) {
    error.value = 'Revisa el nombre, el asunto, la oferta y los días (entre 7 y 365).';
    return;
  }
  try {
    await api('/campanas', { method: 'POST', auth: true, body: r.data });
    Object.assign(nueva, { nombre: '', diasInactivo: 21, asunto: '', oferta: '' });
    await cargar();
  } catch (e) {
    error.value = mensaje(e);
  }
}

async function alternar(c: Campana) {
  try {
    await api(`/campanas/${c.id}`, { method: 'PATCH', auth: true, body: { activa: !c.activa } });
    await cargar();
  } catch (e) {
    error.value = mensaje(e);
  }
}

async function verDestinatarios(c: Campana) {
  error.value = '';
  try {
    vistas.value[c.id] = await api<Vista>(`/campanas/${c.id}/destinatarios`, { auth: true });
  } catch (e) {
    error.value = mensaje(e);
  }
}

async function enviar(c: Campana) {
  const total = vistas.value[c.id]?.total;
  if (total === undefined) return verDestinatarios(c);
  if (!total) return;
  if (!window.confirm(`Se enviará un correo a ${Math.min(total, vistas.value[c.id].limite)} clientes. ¿Continuar?`)) return;
  enviando.value = c.id;
  error.value = '';
  aviso.value = '';
  try {
    const r = await api<{ enviados: number; fallidos: number; pendientes: number }>(`/campanas/${c.id}/enviar`, {
      method: 'POST',
      auth: true,
    });
    aviso.value = `Enviados: ${r.enviados}. Fallidos: ${r.fallidos}. Quedan por enviar: ${r.pendientes}.`;
    await Promise.all([verDestinatarios(c), cargar()]);
  } catch (e) {
    error.value = mensaje(e);
  } finally {
    enviando.value = '';
  }
}

async function canjear() {
  canje.value = null;
  try {
    const r = await api<{ oferta: string; cliente: string }>('/campanas/canjear', {
      method: 'POST',
      auth: true,
      body: { codigo: codigo.value },
    });
    canje.value = { ok: true, texto: `${r.cliente}: ${r.oferta}` };
    codigo.value = '';
  } catch (e) {
    canje.value = { ok: false, texto: mensaje(e) };
  }
}

const fecha = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('es-PE') : '—');
</script>

<template>
  <main class="mx-auto max-w-4xl space-y-6 p-6">
    <h1 class="titulo text-3xl">Club de visitas</h1>
    <CargaCafe v-if="cargando" texto="Cargando el club" />
    <p v-if="error" class="rounded-2xl bg-tomate/10 p-3 text-sm text-tomate">{{ error }}</p>
    <p v-if="aviso" class="rounded-2xl bg-hoja/15 p-3 text-sm text-hoja">{{ aviso }}</p>

    <section class="grid gap-3 sm:grid-cols-3">
      <div class="rounded-3xl bg-white p-4 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5"><p class="text-sm text-tinta/60">Clientes</p><p class="text-3xl font-black">{{ resumen.total }}</p></div>
      <div class="rounded-3xl bg-white p-4 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5"><p class="text-sm text-tinta/60">Aceptan ofertas</p><p class="text-3xl font-black">{{ resumen.conConsentimiento }}</p></div>
      <div class="rounded-3xl bg-white p-4 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5"><p class="text-sm text-tinta/60">Se dieron de baja</p><p class="text-3xl font-black">{{ resumen.bajas }}</p></div>
    </section>

    <section class="rounded-3xl bg-white p-5 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5">
      <h2 class="font-black">Canjear código en caja</h2>
      <form class="mt-2 flex gap-2" @submit.prevent="canjear">
        <input v-model="codigo" placeholder="Código del correo" class="flex-1 rounded-xl border-0 bg-crema ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja p-2 uppercase" />
        <button class="rounded-xl bg-tinta font-bold shadow-md transition hover:bg-cafe active:scale-95 px-4 text-white">Canjear</button>
      </form>
      <p v-if="canje" class="mt-2 rounded-2xl p-3 text-sm" :class="canje.ok ? 'bg-hoja/15 text-hoja' : 'bg-tomate/10 text-tomate'">
        {{ canje.ok ? 'Canjeado → ' : '' }}{{ canje.texto }}
      </p>
    </section>

    <section class="space-y-3">
      <h2 class="font-black">Campañas</h2>
      <article v-for="c in campanas" :key="c.id" class="rounded-3xl bg-white p-5 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5">
        <div class="flex items-start gap-3">
          <div class="flex-1">
            <h3 class="font-black">{{ c.nombre }}</h3>
            <p class="text-sm text-tinta/60">Clientes que no vienen hace {{ c.dias_inactivo }} días o más</p>
            <p class="mt-1 text-sm"><b>Asunto:</b> {{ c.asunto }}</p>
            <p class="text-sm"><b>Oferta:</b> {{ c.oferta }}</p>
          </div>
          <label class="flex items-center gap-1 text-sm"><input type="checkbox" :checked="c.activa" @change="alternar(c)" /> Activa</label>
        </div>
        <div class="mt-3 flex flex-wrap items-center gap-2">
          <button class="rounded-xl border-0 bg-crema ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja px-3 py-1.5 text-sm" @click="verDestinatarios(c)">Ver a quién se enviaría</button>
          <button
            class="rounded bg-tomate px-3 py-1.5 text-sm font-bold text-white disabled:opacity-40"
            :disabled="!c.activa || enviando === c.id || vistas[c.id]?.total === 0"
            @click="enviar(c)"
          >
            {{ enviando === c.id ? 'Enviando…' : 'Enviar ahora' }}
          </button>
          <span v-if="vistas[c.id]" class="text-sm text-tinta/60">
            {{ vistas[c.id].total }} clientes{{ vistas[c.id].total > vistas[c.id].limite ? ` (se envían ${vistas[c.id].limite} por vez)` : '' }}
          </span>
        </div>
        <ul v-if="vistas[c.id]?.clientes.length" class="mt-2 divide-y text-sm">
          <li v-for="x in vistas[c.id].clientes" :key="x.id" class="flex gap-2 py-1">
            <span>{{ x.nombre }}</span><span class="text-tinta/60">{{ x.correo }}</span>
            <span class="ml-auto text-tinta/60">último pedido {{ fecha(x.ultimoPedido) }}</span>
          </li>
        </ul>
      </article>
      <p v-if="!campanas.length" class="text-sm text-tinta/60">Aún no hay campañas.</p>

      <form class="grid gap-2 rounded-3xl bg-white p-5 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5 sm:grid-cols-2" @submit.prevent="crear">
        <h3 class="font-black sm:col-span-2">Nueva campaña</h3>
        <input v-model="nueva.nombre" placeholder="Nombre (solo para ti)" class="rounded-xl border-0 bg-crema ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja p-2" />
        <label class="flex items-center gap-2 text-sm">Sin venir hace <input v-model.number="nueva.diasInactivo" type="number" min="7" max="365" class="w-20 rounded-xl border-0 bg-crema ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja p-2" /> días</label>
        <input v-model="nueva.asunto" placeholder="Asunto del correo" class="rounded-xl border-0 bg-crema ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja p-2 sm:col-span-2" />
        <input v-model="nueva.oferta" placeholder="Oferta (ej.: Un postre de cortesía con tu próxima bebida)" class="rounded-xl border-0 bg-crema ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja p-2 sm:col-span-2" />
        <button class="rounded-xl bg-tinta font-bold shadow-md transition hover:bg-cafe active:scale-95 p-2 text-white sm:col-span-2">Crear campaña</button>
      </form>
    </section>

    <section class="rounded-3xl bg-white p-5 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5">
      <h2 class="font-black">Clientes</h2>
      <table class="mt-2 w-full text-left text-sm">
        <thead class="text-tinta/60"><tr><th class="py-1">Nombre</th><th>Visitas</th><th>Último pedido</th><th>Ofertas</th></tr></thead>
        <tbody>
          <tr v-for="c in clientes" :key="c.id" class="border-t">
            <td class="py-1">{{ c.nombre }}<span v-if="c.correo" class="block text-xs text-tinta/60">{{ c.correo }}</span></td>
            <td>{{ c.visitas }}</td>
            <td>{{ fecha(c.ultimoPedido) }}</td>
            <td>{{ c.baja ? 'Baja' : c.aceptaOfertas ? 'Sí' : 'No' }}</td>
          </tr>
        </tbody>
      </table>
    </section>
  </main>
</template>
