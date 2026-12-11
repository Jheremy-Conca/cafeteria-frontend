<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' });

interface Mesa {
  id: string;
  numero: number;
  zona: string | null;
  token: string;
  activa: boolean;
  mesero_id: string | null;
}
interface Mesero {
  id: string;
  nombre: string;
}

const mesas = ref<Mesa[]>([]);
const qrs = ref<Record<string, string>>({});
const meseros = ref<Mesero[]>([]);
const error = ref('');
const cargando = ref(true);
const masivo = ref('');

async function cargar() {
  try {
    try {
      mesas.value = await api<Mesa[]>('/mesas', { auth: true });
      const personal = await api<{ id: string; nombre: string; rol: string; activo: boolean }[]>('/personal', { auth: true });
      meseros.value = personal.filter((p) => p.rol === 'mesero' && p.activo);
      for (const m of mesas.value) qrs.value[m.id] = await qrSvg(m.token);
    } catch {
      error.value = 'No se pudieron cargar las mesas';
    }
  } finally {
    cargando.value = false;
  }
}
onMounted(cargar);

async function guardar(id: string, cambios: object) {
  error.value = '';
  try {
    await api(`/mesas/${id}`, { method: 'PATCH', auth: true, body: cambios });
    await cargar();
  } catch {
    error.value = 'No se pudo guardar el cambio';
  }
}

const sinMesero = computed(() => mesas.value.filter((m) => m.activa && !m.mesero_id));

/** Asigna de una vez todas las mesas activas que aún no tienen mesero. */
async function asignarSinMesero() {
  if (!masivo.value) return;
  error.value = '';
  try {
    for (const m of sinMesero.value) {
      await api(`/mesas/${m.id}`, { method: 'PATCH', auth: true, body: { meseroId: masivo.value } });
    }
    masivo.value = '';
    await cargar();
  } catch {
    error.value = 'No se pudieron asignar todas las mesas';
  }
}

async function rotar(m: Mesa) {
  if (!confirm(`El QR impreso de la mesa ${m.numero} dejará de funcionar. ¿Continuar?`)) return;
  try {
    await api(`/mesas/${m.id}/rotar-token`, { method: 'POST', auth: true });
    await cargar();
  } catch {
    error.value = 'No se pudo rotar el token';
  }
}
</script>

<template>
  <main class="mx-auto max-w-4xl space-y-4 p-6">
    <div class="flex items-center">
      <h1 class="titulo text-3xl">Mesas y QR</h1>
    <CargaCafe v-if="cargando" texto="Cargando las mesas" />
      <NuxtLink to="/admin/mesas/imprimir" class="ml-auto rounded-xl bg-tinta font-bold shadow-md transition hover:bg-cafe active:scale-95 px-4 py-2 text-sm text-white">
        Imprimir QR
      </NuxtLink>
    </div>
    <p v-if="error" class="rounded-2xl bg-tomate/10 p-2 text-sm text-tomate">{{ error }}</p>

    <section v-if="sinMesero.length" class="flex flex-wrap items-center gap-2 rounded-xl bg-amber-100 p-3 text-sm">
      <span><b>{{ sinMesero.length }}</b> mesas activas sin mesero. Asignarlas a</span>
      <select v-model="masivo" class="rounded-xl bg-white ring-1 ring-tinta/10 p-1">
        <option value="" disabled>Elegir mesero</option>
        <option v-for="x in meseros" :key="x.id" :value="x.id">{{ x.nombre }}</option>
      </select>
      <button class="rounded-xl bg-tinta font-bold shadow-md transition hover:bg-cafe active:scale-95 px-3 py-1 text-white disabled:opacity-40" :disabled="!masivo" @click="asignarSinMesero">Asignar</button>
      <NuxtLink v-if="!meseros.length" to="/admin/personal" class="underline">Primero agrega meseros</NuxtLink>
    </section>

    <div class="grid gap-3 sm:grid-cols-3">
      <article v-for="m in mesas" :key="m.id" class="rounded-3xl bg-white p-4 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5" :class="{ 'opacity-50': !m.activa }">
        <div class="flex items-center">
          <h2 class="text-lg font-black">Mesa {{ m.numero }}</h2>
          <label class="ml-auto flex items-center gap-1 text-sm">
            <input type="checkbox" :checked="m.activa" @change="guardar(m.id, { activa: ($event.target as HTMLInputElement).checked })" />
            Activa
          </label>
        </div>
        <div class="mx-auto my-2 w-32" v-html="qrs[m.id]" />
        <input
          :value="m.zona ?? ''"
          placeholder="Zona"
          class="w-full rounded-xl border-0 bg-crema ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja p-1 text-sm"
          @change="guardar(m.id, { zona: ($event.target as HTMLInputElement).value || null })"
        />
        <select
          :value="m.mesero_id ?? ''"
          class="mt-2 w-full rounded-xl border-0 bg-crema ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja p-1 text-sm"
          @change="guardar(m.id, { meseroId: ($event.target as HTMLSelectElement).value || null })"
        >
          <option value="">Sin mesero</option>
          <option v-for="x in meseros" :key="x.id" :value="x.id">{{ x.nombre }}</option>
        </select>
        <button class="mt-2 text-xs text-tomate" @click="rotar(m)">Rotar QR</button>
      </article>
    </div>
  </main>
</template>
