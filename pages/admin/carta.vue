<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' });

interface Producto {
  id: string;
  nombre: string;
  precio: number;
  agotado: boolean;
  destino: 'barra' | 'cocina';
}
interface Categoria {
  id: string;
  nombre: string;
  visible: boolean;
  products: Producto[];
}

const categorias = ref<Categoria[]>([]);
const error = ref('');
const cargando = ref(true);
const nuevaCategoria = ref('');
const nuevo = reactive({ categoriaId: '', nombre: '', precio: '', destino: 'barra' as 'barra' | 'cocina' });

async function cargar() {
  try {
    try {
      categorias.value = await api<Categoria[]>('/admin/menu', { auth: true });
    } catch {
      error.value = 'No se pudo cargar la carta';
    }
  } finally {
    cargando.value = false;
  }
}
onMounted(cargar);

async function ejecutar(fn: () => Promise<unknown>) {
  error.value = '';
  try {
    await fn();
    await cargar();
  } catch {
    error.value = 'No se pudo guardar el cambio';
  }
}

const crearCategoria = () =>
  ejecutar(async () => {
    await api('/categorias', {
      method: 'POST',
      auth: true,
      body: { nombre: nuevaCategoria.value, orden: categorias.value.length },
    });
    nuevaCategoria.value = '';
  });

const crearProducto = () =>
  ejecutar(async () => {
    await api('/productos', {
      method: 'POST',
      auth: true,
      body: {
        categoriaId: nuevo.categoriaId,
        nombre: nuevo.nombre,
        precio: aCentimos(nuevo.precio),
        destino: nuevo.destino,
      },
    });
    nuevo.nombre = '';
    nuevo.precio = '';
  });

const editarProducto = (id: string, cambios: object) =>
  ejecutar(() => api(`/productos/${id}`, { method: 'PATCH', auth: true, body: cambios }));
const editarCategoria = (id: string, cambios: object) =>
  ejecutar(() => api(`/categorias/${id}`, { method: 'PATCH', auth: true, body: cambios }));
const borrar = (ruta: string) => {
  if (confirm('¿Eliminar?')) ejecutar(() => api(ruta, { method: 'DELETE', auth: true }));
};
</script>

<template>
  <main class="mx-auto max-w-3xl space-y-6 p-6">
    <h1 class="titulo text-3xl">Carta</h1>
    <CargaCafe v-if="cargando" texto="Cargando la carta" />
    <p v-if="error" class="rounded-2xl bg-tomate/10 p-2 text-sm text-tomate">{{ error }}</p>

    <form class="flex gap-2" @submit.prevent="crearCategoria">
      <input v-model="nuevaCategoria" required placeholder="Nueva categoría" class="flex-1 rounded-xl border-0 bg-crema ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja p-2" />
      <button class="rounded-xl bg-tinta font-bold shadow-md transition hover:bg-cafe active:scale-95 px-4 text-white">Agregar</button>
    </form>

    <form v-if="categorias.length" class="grid gap-2 rounded-3xl bg-white p-4 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5 sm:grid-cols-5" @submit.prevent="crearProducto">
      <select v-model="nuevo.categoriaId" required class="rounded-xl border-0 bg-crema ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja p-2">
        <option value="" disabled>Categoría</option>
        <option v-for="c in categorias" :key="c.id" :value="c.id">{{ c.nombre }}</option>
      </select>
      <input v-model="nuevo.nombre" required placeholder="Producto" class="rounded-xl border-0 bg-crema ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja p-2 sm:col-span-2" />
      <input v-model="nuevo.precio" required type="number" min="0" step="0.10" placeholder="Precio S/" class="rounded-xl border-0 bg-crema ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja p-2" />
      <select v-model="nuevo.destino" class="rounded-xl border-0 bg-crema ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja p-2">
        <option value="barra">Barra</option>
        <option value="cocina">Cocina</option>
      </select>
      <button class="rounded-xl bg-hoja font-bold shadow-md transition hover:brightness-110 active:scale-95 p-2 text-white sm:col-span-5">Agregar producto</button>
    </form>

    <section v-for="c in categorias" :key="c.id" class="rounded-3xl bg-white p-4 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5">
      <div class="mb-3 flex items-center gap-3">
        <input
          :value="c.nombre"
          class="flex-1 rounded border border-transparent p-1 text-lg font-black hover:border-tinta/20"
          @change="editarCategoria(c.id, { nombre: ($event.target as HTMLInputElement).value })"
        />
        <label class="flex items-center gap-1 text-sm">
          <input type="checkbox" :checked="c.visible" @change="editarCategoria(c.id, { visible: ($event.target as HTMLInputElement).checked })" />
          Visible
        </label>
        <button class="text-sm text-tomate" @click="borrar(`/categorias/${c.id}`)">Eliminar</button>
      </div>
      <ul class="divide-y">
        <li v-for="p in c.products" :key="p.id" class="flex items-center gap-3 py-2">
          <input
            :value="p.nombre"
            class="flex-1 rounded border border-transparent p-1 hover:border-tinta/20"
            @change="editarProducto(p.id, { nombre: ($event.target as HTMLInputElement).value })"
          />
          <input
            :value="(p.precio / 100).toFixed(2)"
            type="number"
            step="0.10"
            min="0"
            class="w-24 rounded border border-transparent p-1 text-right hover:border-tinta/20"
            @change="editarProducto(p.id, { precio: aCentimos(($event.target as HTMLInputElement).value) })"
          />
          <span class="w-14 text-xs text-tinta/60">{{ p.destino }}</span>
          <label class="flex items-center gap-1 text-sm">
            <input type="checkbox" :checked="p.agotado" @change="editarProducto(p.id, { agotado: ($event.target as HTMLInputElement).checked })" />
            Agotado
          </label>
          <button class="text-sm text-tomate" @click="borrar(`/productos/${p.id}`)">Eliminar</button>
        </li>
        <li v-if="!c.products.length" class="py-2 text-sm text-tinta/60">Sin productos</li>
      </ul>
    </section>
  </main>
</template>
