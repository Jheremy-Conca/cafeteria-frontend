export interface PedidoStaff {
  id: string;
  estado: string;
  total: number;
  nota: string | null;
  creado: string;
  tables: { numero: number; zona: string | null } | null;
  order_items: { id: string; cantidad: number; products: { nombre: string; destino: string } | null }[];
  payments: { estado: string; metodo: string; monto: number }[];
}

/** Pedidos en vivo: Supabase Realtime avisa, la api entrega los datos. Recupera el estado al volver la conexión. */
export function usePedidosEnVivo() {
  const pedidos = ref<PedidoStaff[]>([]);
  const sinConexion = ref(false);
  const error = ref('');
  const ocupados = ref<string[]>([]);
  const cargando = ref(true);
  let temporizador: ReturnType<typeof setTimeout> | undefined;
  let respaldo: ReturnType<typeof setInterval> | undefined;

  async function cargar() {
    try {
      pedidos.value = await api<PedidoStaff[]>('/pedidos', { auth: true });
      sinConexion.value = false;
    } catch {
      sinConexion.value = !navigator.onLine;
      if (navigator.onLine) error.value = 'No se pudieron cargar los pedidos';
    } finally {
      cargando.value = false;
    }
  }
  const pronto = () => {
    clearTimeout(temporizador);
    temporizador = setTimeout(cargar, 300);
  };
  const alVolver = () => {
    sinConexion.value = false;
    cargar();
  };
  const alPerder = () => (sinConexion.value = true);

  /** Evita órdenes repetidas por doble toque mientras la anterior sigue en curso. */
  async function sinRepetir(id: string, accion: () => Promise<unknown>, fallo: string) {
    if (ocupados.value.includes(id)) return;
    ocupados.value.push(id);
    error.value = '';
    try {
      await accion();
    } catch (e: any) {
      error.value = e?.data?.message ?? fallo;
    } finally {
      ocupados.value = ocupados.value.filter((x) => x !== id);
    }
    await cargar();
  }

  const cambiar = (id: string, estado: string) =>
    sinRepetir(id, () => api(`/pedidos/${id}/estado`, { method: 'PATCH', auth: true, body: { estado } }), 'No se pudo cambiar el estado');

  const cobrarEnCaja = (id: string) =>
    sinRepetir(id, () => api(`/pedidos/${id}/pago-caja`, { method: 'POST', auth: true }), 'No se pudo registrar el cobro');

  const confirmarPago = (id: string) =>
    sinRepetir(id, () => api(`/pedidos/${id}/confirmar-pago`, { method: 'POST', auth: true }), 'No se pudo confirmar el pago');

  const rechazarPago = (id: string) =>
    sinRepetir(id, () => api(`/pedidos/${id}/rechazar-pago`, { method: 'POST', auth: true }), 'No se pudo marcar el pago');

  onMounted(() => {
    cargar();
    const canal = useSupabase()
      .channel('pedidos-en-vivo')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, pronto)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'order_items' }, pronto)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payments' }, pronto)
      .subscribe();
    window.addEventListener('online', alVolver);
    window.addEventListener('offline', alPerder);
    respaldo = setInterval(cargar, 20000);
    onBeforeUnmount(() => {
      useSupabase().removeChannel(canal);
      window.removeEventListener('online', alVolver);
      window.removeEventListener('offline', alPerder);
      clearInterval(respaldo);
      clearTimeout(temporizador);
    });
  });

  return { pedidos, sinConexion, error, ocupados, cargando, cambiar, cobrarEnCaja, confirmarPago, rechazarPago, recargar: cargar };
}
