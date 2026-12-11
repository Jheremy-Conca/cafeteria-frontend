<script setup lang="ts">
const props = defineProps<{ class?: string }>();
</script>
<template>
  <div :class="cn('animate-pulse rounded-2xl bg-tinta/10', props.class)" />
</template>
