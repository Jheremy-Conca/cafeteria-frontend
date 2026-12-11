<script setup lang="ts">
import { BarElement, CategoryScale, Chart as ChartJS, LinearScale, Tooltip } from 'chart.js';
import { Bar } from 'vue-chartjs';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);

const props = defineProps<{
  etiquetas: string[];
  valores: number[];
  /** Colores por barra; si falta usa el color de la marca. */
  colores?: string[];
  color?: string;
  horizontal?: boolean;
  formato?: (n: number) => string;
}>();

const datos = computed(() => ({
  labels: props.etiquetas,
  datasets: [
    {
      data: props.valores,
      backgroundColor: props.colores ?? props.color ?? '#d6246e',
      borderRadius: 8,
      maxBarThickness: 36,
    },
  ],
}));

const opciones = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  indexAxis: props.horizontal ? ('y' as const) : ('x' as const),
  plugins: {
    legend: { display: false },
    tooltip: { callbacks: { label: (c: any) => (props.formato ? props.formato(c.parsed[props.horizontal ? 'x' : 'y']) : String(c.parsed.y)) } },
  },
  scales: {
    x: { grid: { display: !!props.horizontal }, border: { display: false } },
    y: { grid: { display: !props.horizontal }, border: { display: false }, beginAtZero: true },
  },
}));
</script>

<template>
  <ClientOnly>
    <Bar :data="datos" :options="opciones" />
  </ClientOnly>
</template>
