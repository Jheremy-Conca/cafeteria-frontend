<script setup lang="ts">
const props = defineProps<{ class?: string }>();
const modelo = defineModel<string>();
</script>
<template>
  <input
    v-model="modelo"
    :class="cn('flex h-11 w-full rounded-xl border-0 bg-crema px-4 text-sm text-tinta ring-1 ring-tinta/10 transition placeholder:text-tinta/40 focus:outline-none focus:ring-2 focus:ring-naranja disabled:opacity-50', props.class)"
  />
</template>
