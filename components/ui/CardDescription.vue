<script setup lang="ts">
const props = defineProps<{ class?: string }>();
</script>
<template>
  <p :class="cn('text-sm text-tinta/60', props.class)"><slot /></p>
</template>
