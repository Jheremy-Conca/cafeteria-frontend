<script setup lang="ts">
const { public: cfg } = useRuntimeConfig();
const splash = ref(true);
onNuxtReady(() => setTimeout(() => (splash.value = false), 350));
useHead({ title: cfg.nombreLocal });
</script>

<template>
  <UApp>
    <NuxtLoadingIndicator color="#d6246e" :height="4" />
    <Transition leave-active-class="transition-opacity duration-500" leave-to-class="opacity-0">
      <CargaCafe v-if="splash" pantalla :texto="`${cfg.nombreLocal}`" />
    </Transition>
    <NuxtLayout>
      <NuxtPage :transition="{ name: 'pagina', mode: 'out-in' }" />
    </NuxtLayout>
  </UApp>
</template>
