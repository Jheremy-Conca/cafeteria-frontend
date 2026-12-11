<script setup lang="ts">
const token = useRoute().params.token as string;
const carrito = useCarritoStore();
carrito.usarMesa(token);

const nota = ref('');
const nombre = ref('');
const correo = ref('');
const aceptaOfertas = ref(false);
const enviando = ref(false);
const error = ref('');

async function enviar() {
  if (enviando.value || !carrito.lineas.length) return;
  enviando.value = true;
  error.value = '';
  try {
    const pedido = await api<{ id: string }>('/pedidos', {
      method: 'POST',
      body: {
        tokenMesa: token,
        claveIdempotencia: carrito.clave(),
        nota: nota.value || undefined,
        items: carrito.lineas.map((l) => ({ productoId: l.productoId, cantidad: l.cantidad })),
        cliente: nombre.value
          ? { nombre: nombre.value, correo: correo.value || undefined, aceptaOfertas: aceptaOfertas.value }
          : undefined,
      },
    });
    carrito.pedidoEnviado(pedido.id);
    await navigateTo(`/m/${token}/pedido/${pedido.id}`);
  } catch (e: any) {
    // El carrito y la clave se conservan: se puede reintentar sin duplicar el pedido.
    error.value = !navigator.onLine
      ? 'Sin internet. Tu pedido está guardado; vuelve a intentar al reconectar.'
      : (Array.isArray(e?.data?.message) ? e.data.message.join(', ') : e?.data?.message) ?? 'No se pudo enviar el pedido';
  } finally {
    enviando.value = false;
  }
}
</script>

<template>
  <main class="mx-auto max-w-md space-y-4 p-4 pb-40">
    <NuxtLink :to="`/m/${token}`" class="text-sm font-bold underline">← Volver a la carta</NuxtLink>
    <h1 class="titulo text-5xl">Tu <span class="text-tomate">pedido</span></h1>
    <p v-if="!carrito.lineas.length" class="text-stone-500">Aún no agregaste nada.</p>

    <ul class="space-y-2">
      <li v-for="l in carrito.lineas" :key="l.productoId" class="flex items-center gap-2 rounded-2xl bg-white p-3">
        <span class="flex-1 font-bold">{{ l.nombre }}</span>
        <button class="size-8 rounded-full bg-crema font-black" @click="carrito.cambiar(l.productoId, -1)">−</button>
        <span class="w-5 text-center font-bold">{{ l.cantidad }}</span>
        <button class="size-8 rounded-full bg-tinta font-black text-white" @click="carrito.cambiar(l.productoId, 1)">+</button>
        <span class="w-20 text-right text-sm font-bold">{{ soles(l.precio * l.cantidad) }}</span>
      </li>
    </ul>

    <textarea v-model="nota" maxlength="300" placeholder="Nota para la cocina (opcional)" class="w-full rounded-2xl border-0 bg-white p-3" />

    <details class="rounded-3xl bg-hoja p-4 text-white">
      <summary class="titulo cursor-pointer text-lg">Súmate al club (opcional)</summary>
      <div class="mt-3 space-y-2 text-tinta">
        <input v-model="nombre" placeholder="Tu nombre" class="w-full rounded-xl border-0 bg-white p-3" />
        <input v-model="correo" type="email" placeholder="Correo" class="w-full rounded-xl border-0 bg-white p-3" />
        <label class="flex gap-2 text-xs text-white">
          <input v-model="aceptaOfertas" type="checkbox" :disabled="!correo" />
          Acepto recibir ofertas por correo. Puedo darme de baja en cualquier momento.
        </label>
      </div>
    </details>

    <p v-if="error" class="rounded-2xl bg-red-100 p-3 text-sm text-red-700">{{ error }}</p>

    <div class="fixed inset-x-0 bottom-0 bg-tinta p-4 text-white">
      <div class="mx-auto max-w-md space-y-3">
        <div class="flex items-center justify-between">
          <span class="titulo text-lg">Total</span><span class="text-xl font-black">{{ soles(carrito.total) }}</span>
        </div>
        <button
          :disabled="enviando || !carrito.lineas.length"
          class="titulo block w-full rounded-full bg-naranja p-4 text-tinta disabled:opacity-40"
          @click="enviar"
        >
          {{ enviando ? 'Enviando…' : 'Pedir y pagar en caja' }}
        </button>
      </div>
    </div>
  </main>
</template>
