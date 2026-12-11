export interface Etapa {
  estado: string;
  nombre: string;
  umbralMin: number;
  muestras: number;
  promedioMin: number;
  p90Min: number;
  razon: number;
}

export interface Metricas {
  dias: number;
  resumen: { ventas: number; pedidos: number; cancelados: number; ticketPromedio: number };
  porDia: { dia: string; ventas: number; pedidos: number }[];
  porHora: { hora: number; pedidos: number; ventas: number }[];
  topProductos: { nombre: string; cantidad: number; monto: number }[];
  metodosPago: { metodo: string; monto: number }[];
  etapas: Etapa[];
  cuelloDeBotella: Etapa | null;
  alertas: { pedidoId: string; mesa: number | null; estado: string; etapa: string; minutos: number; umbralMin: number }[];
}

/** Carga el dashboard y lo refresca cada 30 s (las alertas cambian con el servicio). */
export function useMetricas(dias: Ref<number>) {
  const datos = ref<Metricas | null>(null);
  const error = ref('');
  const cargando = ref(false);
  let reloj: ReturnType<typeof setInterval> | undefined;

  async function cargar() {
    cargando.value = true;
    try {
      datos.value = await api<Metricas>(`/metricas?dias=${dias.value}`, { auth: true });
      error.value = '';
    } catch (e: any) {
      error.value = e?.data?.message ?? e?.message ?? 'No se pudieron cargar las métricas';
    } finally {
      cargando.value = false;
    }
  }

  onMounted(() => {
    cargar();
    reloj = setInterval(cargar, 30000);
  });
  onBeforeUnmount(() => clearInterval(reloj));
  watch(dias, cargar);

  return { datos, error, cargando, recargar: cargar };
}
