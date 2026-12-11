<script setup lang="ts">
import { Coffee, QrCode, Smartphone } from 'lucide-vue-next';

const { public: cfg } = useRuntimeConfig();
const pasos = [
  { icono: QrCode, titulo: 'Escanea', texto: 'El código QR que está en tu mesa.' },
  { icono: Coffee, titulo: 'Elige', texto: 'Mira la carta y arma tu pedido.' },
  { icono: Smartphone, titulo: 'Sigue tu pedido', texto: 'Te avisamos cuando va para tu mesa.' },
];
</script>

<template>
  <main class="min-h-screen">
    <section class="granos relative overflow-hidden bg-linear-to-b from-[#5a1236] to-tinta px-6 pb-16 pt-14 text-center text-crema">
      <div class="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-naranja/35 blur-3xl" />
      <TazaCafe class="mx-auto size-28 animate-flota text-crema" />
      <h1 class="titulo relative mt-6 text-5xl">{{ cfg.nombreLocal }}</h1>
      <p class="relative mx-auto mt-3 max-w-xs text-crema/70">Escanea el QR de tu mesa para ver la carta y pedir desde tu celular.</p>
    </section>
    <ul class="mx-auto -mt-8 grid max-w-md gap-3 px-4 pb-12">
      <li v-for="(p, i) in pasos" :key="p.titulo" class="flex animate-entra items-center gap-4 rounded-3xl bg-white p-4 shadow-lg shadow-tinta/5" :style="{ animationDelay: `${i * 0.1}s` }">
        <span class="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-naranja/20 text-cafe"><component :is="p.icono" class="size-6" /></span>
        <div>
          <p class="titulo text-base">{{ p.titulo }}</p>
          <p class="text-sm text-tinta/60">{{ p.texto }}</p>
        </div>
      </li>
    </ul>
  </main>
</template>
