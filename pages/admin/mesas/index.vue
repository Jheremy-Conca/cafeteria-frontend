<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' });

interface Mesa {
  id: string;
  numero: number;
  zona: string | null;
  token: string;
  activa: boolean;
}

const mesas = ref<Mesa[]>([]);
const qrs = ref<Record<string, string>>({});
const error = ref('');

async function cargar() {
  try {
    mesas.value = await api<Mesa[]>('/mesas', { auth: true });
    for (const m of mesas.value) qrs.value[m.id] = await qrSvg(m.token);
  } catch {
    error.value = 'No se pudieron cargar las mesas';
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
      <h1 class="text-2xl font-black">Mesas y QR</h1>
      <NuxtLink to="/admin/mesas/imprimir" class="ml-auto rounded bg-stone-900 px-4 py-2 text-sm text-white">
        Imprimir QR
      </NuxtLink>
    </div>
    <p v-if="error" class="rounded bg-red-100 p-2 text-sm text-red-700">{{ error }}</p>

    <div class="grid gap-3 sm:grid-cols-3">
      <article v-for="m in mesas" :key="m.id" class="rounded-xl bg-white p-4" :class="{ 'opacity-50': !m.activa }">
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
          class="w-full rounded border p-1 text-sm"
          @change="guardar(m.id, { zona: ($event.target as HTMLInputElement).value || null })"
        />
        <button class="mt-2 text-xs text-red-600" @click="rotar(m)">Rotar QR</button>
      </article>
    </div>
  </main>
</template>
