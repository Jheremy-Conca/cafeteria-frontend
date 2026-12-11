<script setup lang="ts">
definePageMeta({ middleware: 'admin' });

interface Mesa {
  id: string;
  numero: number;
  zona: string | null;
  token: string;
  activa: boolean;
}

const mesas = ref<Mesa[]>([]);
const qrs = ref<Record<string, string>>({});

const imprimir = () => window.print();

onMounted(async () => {
  mesas.value = (await api<Mesa[]>('/mesas', { auth: true })).filter((m) => m.activa);
  for (const m of mesas.value) qrs.value[m.id] = await qrSvg(m.token);
});
</script>

<template>
  <main class="p-6">
    <button class="mb-4 rounded-xl bg-tinta font-bold shadow-md transition hover:bg-cafe active:scale-95 px-4 py-2 text-white print:hidden" @click="imprimir">
      Imprimir
    </button>
    <div class="grid grid-cols-3 gap-6">
      <section
        v-for="m in mesas"
        :key="m.id"
        class="break-inside-avoid rounded-xl border-2 border-stone-900 p-4 text-center"
      >
        <p class="text-sm uppercase tracking-wide">Escanea y pide</p>
        <div class="mx-auto my-2 w-40" v-html="qrs[m.id]" />
        <p class="text-3xl font-black">Mesa {{ m.numero }}</p>
        <p v-if="m.zona" class="text-sm text-tinta/60">{{ m.zona }}</p>
      </section>
    </div>
  </main>
</template>
