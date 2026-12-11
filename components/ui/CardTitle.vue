<script setup lang="ts">
const props = defineProps<{ class?: string }>();
</script>
<template>
  <h2 :class="cn('titulo text-3xl', props.class)"><slot /></h2>
</template>
