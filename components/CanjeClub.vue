<script setup lang="ts">
const codigo = ref('');
const enviando = ref(false);
const resultado = ref<{ ok: boolean; texto: string } | null>(null);

const mensaje = (e: any) => {
  const m = e?.data?.message;
  return (Array.isArray(m) ? m.join(', ') : typeof m === 'string' ? m : m && JSON.stringify(m)) ?? e?.message ?? 'Error';
};

async function canjear() {
  if (enviando.value || !codigo.value.trim()) return;
  enviando.value = true;
  resultado.value = null;
  try {
    const r = await api<{ oferta: string; cliente: string }>('/campanas/canjear', {
      method: 'POST',
      auth: true,
      body: { codigo: codigo.value },
    });
    resultado.value = { ok: true, texto: `${r.cliente}: ${r.oferta}` };
    codigo.value = '';
  } catch (e) {
    resultado.value = { ok: false, texto: mensaje(e) };
  } finally {
    enviando.value = false;
  }
}
</script>

<template>
  <section class="rounded-3xl bg-white p-5 shadow-lg shadow-tinta/5 ring-1 ring-tinta/5">
    <h2 class="font-black">Canjear código del club</h2>
    <p class="text-sm text-tinta/60">El cliente muestra el código que recibió por correo.</p>
    <form class="mt-2 flex gap-2" @submit.prevent="canjear">
      <input
        v-model="codigo"
        placeholder="Código"
        maxlength="16"
        autocapitalize="characters"
        autocomplete="off"
        class="min-w-0 flex-1 rounded-xl border-0 bg-crema p-2 uppercase tracking-widest ring-1 ring-tinta/10 focus:outline-none focus:ring-2 focus:ring-naranja"
      />
      <button :disabled="enviando || !codigo.trim()" class="rounded-xl bg-tinta px-4 font-bold text-white shadow-md transition hover:bg-cafe active:scale-95 disabled:opacity-40">
        {{ enviando ? 'Validando…' : 'Canjear' }}
      </button>
    </form>
    <p v-if="resultado" class="mt-2 rounded-2xl p-3 text-sm font-bold" :class="resultado.ok ? 'bg-hoja/15 text-hoja' : 'bg-tomate/10 text-tomate'">
      {{ resultado.ok ? 'Canjeado → ' : '' }}{{ resultado.texto }}
    </p>
  </section>
</template>
