<script setup lang="ts">
const props = defineProps<{ class?: string }>();
</script>
<template>
  <div :class="cn('p-6 pt-2', props.class)"><slot /></div>
</template>
