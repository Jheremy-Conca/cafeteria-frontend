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
  let temporizador: ReturnType<typeof setTimeout> | undefined;
  let respaldo: ReturnType<typeof setInterval> | undefined;

  async function cargar() {
    try {
      pedidos.value = await api<PedidoStaff[]>('/pedidos', { auth: true });
      sinConexion.value = false;
    } catch {
      sinConexion.value = !navigator.onLine;
      if (navigator.onLine) error.value = 'No se pudieron cargar los pedidos';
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

  async function cambiar(id: string, estado: string) {
    error.value = '';
    try {
      await api(`/pedidos/${id}/estado`, { method: 'PATCH', auth: true, body: { estado } });
    } catch (e: any) {
      error.value = e?.data?.message ?? 'No se pudo cambiar el estado';
    }
    await cargar();
  }

  async function cobrarEnCaja(id: string) {
    error.value = '';
    try {
      await api(`/pedidos/${id}/pago-caja`, { method: 'POST', auth: true });
    } catch (e: any) {
      error.value = e?.data?.message ?? 'No se pudo registrar el cobro';
    }
    await cargar();
  }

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

  return { pedidos, sinConexion, error, cambiar, cobrarEnCaja, recargar: cargar };
}
