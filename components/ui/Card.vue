<script setup lang="ts">
const props = defineProps<{ class?: string }>();
</script>
<template>
  <div :class="cn('rounded-3xl bg-white text-tinta shadow-xl shadow-tinta/5 ring-1 ring-tinta/5', props.class)"><slot /></div>
</template>
