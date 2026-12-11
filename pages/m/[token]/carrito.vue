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
  <main class="mx-auto max-w-md space-y-4 p-4 pb-24">
    <NuxtLink :to="`/m/${token}`" class="text-sm underline">← Volver a la carta</NuxtLink>
    <h1 class="text-2xl font-black">Tu pedido</h1>
    <p v-if="!carrito.lineas.length" class="text-stone-500">Aún no agregaste nada.</p>

    <ul class="divide-y rounded-xl bg-white">
      <li v-for="l in carrito.lineas" :key="l.productoId" class="flex items-center gap-2 p-3">
        <span class="flex-1">{{ l.nombre }}</span>
        <button class="size-7 rounded-full bg-stone-200" @click="carrito.cambiar(l.productoId, -1)">−</button>
        <span class="w-5 text-center">{{ l.cantidad }}</span>
        <button class="size-7 rounded-full bg-stone-200" @click="carrito.cambiar(l.productoId, 1)">+</button>
        <span class="w-20 text-right">{{ soles(l.precio * l.cantidad) }}</span>
      </li>
    </ul>

    <textarea v-model="nota" maxlength="300" placeholder="Nota para la cocina (opcional)" class="w-full rounded border p-2" />

    <details class="rounded-xl bg-white p-3">
      <summary class="cursor-pointer font-bold">Club de visitas (opcional)</summary>
      <div class="mt-2 space-y-2">
        <input v-model="nombre" placeholder="Tu nombre" class="w-full rounded border p-2" />
        <input v-model="correo" type="email" placeholder="Correo" class="w-full rounded border p-2" />
        <label class="flex gap-2 text-xs">
          <input v-model="aceptaOfertas" type="checkbox" :disabled="!correo" />
          Acepto recibir ofertas por correo. Puedo darme de baja en cualquier momento.
        </label>
      </div>
    </details>

    <p v-if="error" class="rounded bg-red-100 p-2 text-sm text-red-700">{{ error }}</p>

    <div class="fixed inset-x-0 bottom-0 space-y-2 bg-white p-4 shadow-[0_-2px_8px_rgba(0,0,0,.1)]">
      <div class="mx-auto flex max-w-md items-center justify-between font-black">
        <span>Total</span><span>{{ soles(carrito.total) }}</span>
      </div>
      <button
        :disabled="enviando || !carrito.lineas.length"
        class="mx-auto block w-full max-w-md rounded bg-stone-900 p-3 font-bold text-white disabled:opacity-40"
        @click="enviar"
      >
        {{ enviando ? 'Enviando…' : 'Pedir y pagar en caja' }}
      </button>
    </div>
  </main>
</template>
