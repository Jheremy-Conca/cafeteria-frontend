<script setup lang="ts">
import { personalSchema } from '~/shared';

definePageMeta({ layout: 'admin', middleware: 'admin' });

interface Persona {
  id: string;
  nombre: string;
  rol: 'admin' | 'mesero' | 'barra';
  activo: boolean;
  correo: string | null;
}

const personas = ref<Persona[]>([]);
const error = ref('');
const cargando = ref(true);
const nuevo = reactive({ nombre: '', correo: '', password: '', rol: 'mesero' as Persona['rol'] });
const ETIQUETA = { admin: 'Administrador', mesero: 'Mesero', barra: 'Barra / cocina' };

const mensaje = (e: any) => {
  const m = e?.data?.message;
  return typeof m === 'string' ? m : e?.message ?? 'Error';
};

async function cargar() {
  try {
    try {
      personas.value = await api<Persona[]>('/personal', { auth: true });
    } catch (e) {
      error.value = mensaje(e);
    }
  } finally {
    cargando.value = false;
  }
}
onMounted(cargar);

async function crear() {
  error.value = '';
  const r = personalSchema.safeParse(nuevo);
  if (!r.success) {
    error.value = 'Revisa el nombre, el correo y que la contraseña tenga al menos 8 caracteres.';
    return;
  }
  try {
    await api('/personal', { method: 'POST', auth: true, body: r.data });
    Object.assign(nuevo, { nombre: '', correo: '', password: '', rol: 'mesero' });
    await cargar();
  } catch (e) {
    error.value = mensaje(e);
  }
}

async function cambiar(p: Persona, cambios: object) {
  error.value = '';
  try {
    await api(`/personal/${p.id}`, { method: 'PATCH', auth: true, body: cambios });
  } catch (e) {
    error.value = mensaje(e);
  }
  await cargar();
}
</script>

<template>
  <main class="mx-auto max-w-3xl space-y-6 p-6">
    <h1 class="titulo text-3xl">Personal</h1>
    <CargaCafe v-if="cargando" texto="Cargando el personal" />
    <p v-if="error" class="rounded-2xl bg-tomate/10 p-3 text-sm text-tomate">{{ error }}</p>

    <section class="rounded-3xl bg-white p-5 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5">
      <ul class="divide-y">
        <li v-for="p in personas" :key="p.id" class="flex flex-wrap items-center gap-3 py-2" :class="{ 'opacity-50': !p.activo }">
          <div class="flex-1">
            <p class="font-bold">{{ p.nombre }}</p>
            <p class="text-xs text-tinta/60">{{ p.correo ?? 'sin correo visible' }}</p>
          </div>
          <select :value="p.rol" class="rounded-xl border-0 bg-crema ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja p-1 text-sm" @change="cambiar(p, { rol: ($event.target as HTMLSelectElement).value })">
            <option v-for="(t, r) in ETIQUETA" :key="r" :value="r">{{ t }}</option>
          </select>
          <label class="flex items-center gap-1 text-sm">
            <input type="checkbox" :checked="p.activo" @change="cambiar(p, { activo: ($event.target as HTMLInputElement).checked })" />
            Activo
          </label>
        </li>
      </ul>
      <p v-if="!personas.length" class="text-sm text-tinta/60">Aún no hay personal.</p>
    </section>

    <form class="grid gap-2 rounded-3xl bg-white p-5 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5 sm:grid-cols-2" @submit.prevent="crear">
      <h2 class="font-black sm:col-span-2">Agregar persona</h2>
      <input v-model="nuevo.nombre" placeholder="Nombre" class="rounded-xl border-0 bg-crema ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja p-2" />
      <select v-model="nuevo.rol" class="rounded-xl border-0 bg-crema ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja p-2">
        <option v-for="(t, r) in ETIQUETA" :key="r" :value="r">{{ t }}</option>
      </select>
      <input v-model="nuevo.correo" type="email" placeholder="Correo (para iniciar sesión)" class="rounded-xl border-0 bg-crema ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja p-2" />
      <input v-model="nuevo.password" type="text" placeholder="Contraseña inicial (mín. 8)" class="rounded-xl border-0 bg-crema ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja p-2" autocomplete="off" />
      <button class="rounded-xl bg-tinta font-bold shadow-md transition hover:bg-cafe active:scale-95 p-2 text-white sm:col-span-2">Crear</button>
      <p class="text-xs text-tinta/60 sm:col-span-2">Entrégale esta contraseña en persona. Puede iniciar sesión en /login.</p>
    </form>
  </main>
</template>
