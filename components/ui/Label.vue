<script setup lang="ts">
const props = defineProps<{ class?: string }>();
</script>
<template>
  <label :class="cn('text-xs font-bold uppercase tracking-wide text-tinta/70', props.class)"><slot /></label>
</template>
