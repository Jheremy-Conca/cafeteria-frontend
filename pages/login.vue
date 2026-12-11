<script setup lang="ts">
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-vue-next';

const { public: cfg } = useRuntimeConfig();
const correo = ref('');
const clave = ref('');
const verClave = ref(false);
const error = ref('');
const cargando = ref(false);

async function entrar() {
  error.value = '';
  cargando.value = true;
  const sb = useSupabase();
  const { error: e } = await sb.auth.signInWithPassword({ email: correo.value, password: clave.value });
  if (e) {
    cargando.value = false;
    error.value = 'Correo o contraseña incorrectos';
    return;
  }
  const { data: u } = await sb.auth.getUser();
  const { data: fila } = await sb.from('staff').select('rol').eq('id', u.user?.id ?? '').maybeSingle();
  await navigateTo(fila?.rol === 'mesero' ? '/mesero' : fila?.rol === 'barra' ? '/barra' : '/admin');
}
</script>

<template>
  <main class="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
    <aside class="granos relative hidden flex-col justify-between overflow-hidden bg-linear-to-br from-tinta via-[#2a0d1d] to-[#5a1236] p-12 text-crema lg:flex">
      <div class="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-naranja/35 blur-3xl" />
      <div class="pointer-events-none absolute -bottom-32 -left-16 size-96 rounded-full bg-tomate/40 blur-3xl" />
      <p class="titulo relative text-2xl">{{ cfg.nombreLocal }}</p>
      <div class="relative">
        <TazaCafe class="size-40 animate-flota text-crema" />
        <h2 class="titulo mt-8 text-6xl">Cada mesa,<br />a tiempo.</h2>
        <p class="mt-4 max-w-sm text-crema/70">Pedidos, cocina y caja en un solo lugar para que el café llegue caliente y el equipo trabaje tranquilo.</p>
      </div>
      <p class="relative text-xs text-crema/50">Acceso solo para el personal del local</p>
    </aside>

    <section class="flex items-center justify-center bg-crema p-6">
      <div class="w-full max-w-sm animate-entra">
        <div class="mb-6 text-center lg:hidden">
          <img src="/favicon.svg" alt="" class="mx-auto size-20 drop-shadow-md" />
          <p class="titulo mt-2 text-2xl">{{ cfg.nombreLocal }}</p>
        </div>
        <UiCard>
          <UiCardHeader>
            <UiBadge variant="acento" class="w-fit"><ShieldCheck class="size-3.5" /> Personal</UiBadge>
            <UiCardTitle>Ingresar</UiCardTitle>
            <UiCardDescription>Usa el correo y la contraseña que te dieron.</UiCardDescription>
          </UiCardHeader>
          <UiCardContent>
            <form class="space-y-4" @submit.prevent="entrar">
              <div class="space-y-1.5">
                <UiLabel for="correo">Correo</UiLabel>
                <div class="relative">
                  <Mail class="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-tinta/40" />
                  <UiInput id="correo" v-model="correo" type="email" required autocomplete="username" placeholder="tu@correo.com" class="pl-10" />
                </div>
              </div>
              <div class="space-y-1.5">
                <UiLabel for="clave">Contraseña</UiLabel>
                <div class="relative">
                  <Lock class="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-tinta/40" />
                  <UiInput id="clave" v-model="clave" :type="verClave ? 'text' : 'password'" required autocomplete="current-password" placeholder="••••••••" class="px-10" />
                  <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 text-tinta/50 hover:text-tinta" :aria-label="verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'" @click="verClave = !verClave">
                    <EyeOff v-if="verClave" class="size-4" />
                    <Eye v-else class="size-4" />
                  </button>
                </div>
              </div>
              <UiAlert v-if="error" variant="error">{{ error }}</UiAlert>
              <UiButton type="submit" size="lg" class="w-full" :cargando="cargando">
                {{ cargando ? 'Entrando…' : 'Entrar' }}
              </UiButton>
            </form>
          </UiCardContent>
        </UiCard>
        <p class="mt-6 text-center text-xs text-tinta/50">¿Eres cliente? Escanea el QR de tu mesa.</p>
      </div>
    </section>
  </main>
</template>
