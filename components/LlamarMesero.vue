<script setup lang="ts">
import { BellRing, Check } from 'lucide-vue-next';

const props = defineProps<{ token: string }>();

const estado = ref<'libre' | 'enviando' | 'avisado'>('libre');
const error = ref('');
let vuelta: ReturnType<typeof setTimeout> | undefined;

async function llamar() {
  if (estado.value !== 'libre') return;
  estado.value = 'enviando';
  error.value = '';
  try {
    await api('/llamados', { method: 'POST', body: { tokenMesa: props.token } });
    estado.value = 'avisado';
    // Pasado un rato se puede volver a llamar si nadie vino.
    vuelta = setTimeout(() => (estado.value = 'libre'), 120_000);
  } catch (e: any) {
    estado.value = 'libre';
    error.value = e?.status === 429 ? 'Espera un momento antes de volver a llamar.' : 'No pudimos avisar. Levanta la mano o intenta otra vez.';
  }
}
onBeforeUnmount(() => clearTimeout(vuelta));
</script>

<template>
  <div>
    <button
      :disabled="estado !== 'libre'"
      class="flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-bold shadow-sm transition active:scale-95"
      :class="estado === 'avisado' ? 'bg-hoja/15 text-hoja' : 'bg-white text-tinta'"
      @click="llamar"
    >
      <Check v-if="estado === 'avisado'" class="size-5" />
      <BellRing v-else class="size-5" />
      {{ estado === 'avisado' ? 'Ya avisamos al mesero, enseguida viene' : estado === 'enviando' ? 'Avisando…' : 'Llamar al mesero' }}
    </button>
    <p v-if="error" class="mt-1 text-center text-xs text-tomate">{{ error }}</p>
  </div>
</template>
