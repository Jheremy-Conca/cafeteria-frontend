<script setup lang="ts">
definePageMeta({ ssr: false });

const { c, f } = useRoute().query as { c?: string; f?: string };
const { public: cfg } = useRuntimeConfig();
const estado = ref<'listo' | 'enviando' | 'hecho' | 'error'>('listo');

async function darDeBaja() {
  estado.value = 'enviando';
  try {
    await api('/club/baja', { method: 'POST', body: { clienteId: c, firma: f } });
    estado.value = 'hecho';
  } catch {
    estado.value = 'error';
  }
}
</script>

<template>
  <main class="mx-auto max-w-md space-y-4 p-6">
    <h1 class="titulo text-4xl">{{ cfg.nombreLocal }}</h1>
    <template v-if="!c || !f || estado === 'error'">
      <p class="rounded-2xl bg-white p-4">Este enlace no es válido o ya venció. Si quieres darte de baja, responde al correo que recibiste.</p>
    </template>
    <template v-else-if="estado === 'hecho'">
      <p class="rounded-2xl bg-hoja p-4 font-bold text-white">Listo, ya no te enviaremos más ofertas.</p>
    </template>
    <template v-else>
      <p>¿Quieres dejar de recibir ofertas por correo?</p>
      <button class="titulo w-full rounded-full bg-tinta p-4 text-white disabled:opacity-50" :disabled="estado === 'enviando'" @click="darDeBaja">
        Darme de baja
      </button>
    </template>
  </main>
</template>
