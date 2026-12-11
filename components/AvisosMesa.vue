<script setup lang="ts">
import { BellRing } from 'lucide-vue-next';

const { llamados, ocupados, error, atender } = useLlamadosEnVivo();
</script>

<template>
  <div v-if="llamados.length || error" class="space-y-2">
    <p v-if="error" class="rounded-2xl bg-tomate/10 p-2 text-sm text-tomate">{{ error }}</p>
    <div
      v-for="l in llamados"
      :key="l.id"
      class="flex items-center gap-3 rounded-3xl bg-naranja p-3 font-bold text-tinta shadow-lg shadow-naranja/30"
    >
      <BellRing class="size-6 shrink-0 animate-pulse" />
      <span class="flex-1">Mesa {{ l.tables?.numero }} te llama<span class="block text-xs font-normal">hace {{ minutosDesde(l.creado) }} min</span></span>
      <button
        :disabled="ocupados.includes(l.id)"
        class="rounded-xl bg-tinta px-3 py-1.5 text-sm text-white transition active:scale-95 disabled:opacity-40"
        @click="atender(l.id)"
      >
        Ya voy
      </button>
    </div>
  </div>
</template>
