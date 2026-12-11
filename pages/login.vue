<script setup lang="ts">
const correo = ref('');
const clave = ref('');
const error = ref('');
const cargando = ref(false);

async function entrar() {
  error.value = '';
  cargando.value = true;
  const { error: e } = await useSupabase().auth.signInWithPassword({
    email: correo.value,
    password: clave.value,
  });
  cargando.value = false;
  if (e) error.value = 'Correo o contraseña incorrectos';
  else {
    const sb = useSupabase();
    const { data: u } = await sb.auth.getUser();
    const { data: fila } = await sb.from('staff').select('rol').eq('id', u.user?.id ?? '').maybeSingle();
    await navigateTo(fila?.rol === 'mesero' ? '/mesero' : fila?.rol === 'barra' ? '/barra' : '/admin');
  }
}
</script>

<template>
  <main class="mx-auto max-w-sm p-6">
    <h1 class="mb-4 text-2xl font-black">Ingresar</h1>
    <form class="space-y-3" @submit.prevent="entrar">
      <input v-model="correo" type="email" required placeholder="Correo" class="w-full rounded border p-2" />
      <input v-model="clave" type="password" required placeholder="Contraseña" class="w-full rounded border p-2" />
      <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
      <button :disabled="cargando" class="w-full rounded bg-stone-900 p-2 text-white disabled:opacity-50">
        Entrar
      </button>
    </form>
  </main>
</template>
