export interface Llamado {
  id: string;
  creado: string;
  tables: { numero: number; zona: string | null } | null;
}

/** Llamadas abiertas desde las mesas: Realtime avisa, la api entrega los datos. */
export function useLlamadosEnVivo() {
  const llamados = ref<Llamado[]>([]);
  const ocupados = ref<string[]>([]);
  const error = ref('');
  let temporizador: ReturnType<typeof setTimeout> | undefined;
  let respaldo: ReturnType<typeof setInterval> | undefined;

  async function cargar() {
    try {
      llamados.value = await api<Llamado[]>('/llamados', { auth: true });
    } catch {
      /* el panel de pedidos ya avisa si no hay conexión */
    }
  }
  const pronto = () => {
    clearTimeout(temporizador);
    temporizador = setTimeout(cargar, 300);
  };

  async function atender(id: string) {
    if (ocupados.value.includes(id)) return;
    ocupados.value.push(id);
    error.value = '';
    try {
      await api(`/llamados/${id}/atender`, { method: 'POST', auth: true });
    } catch (e: any) {
      error.value = e?.data?.message ?? 'No se pudo marcar como atendida';
    } finally {
      ocupados.value = ocupados.value.filter((x) => x !== id);
    }
    await cargar();
  }

  onMounted(() => {
    cargar();
    const canal = useSupabase()
      .channel('llamados-en-vivo')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'llamados' }, pronto)
      .subscribe();
    respaldo = setInterval(cargar, 20000);
    onBeforeUnmount(() => {
      useSupabase().removeChannel(canal);
      clearInterval(respaldo);
      clearTimeout(temporizador);
    });
  });

  return { llamados, ocupados, error, atender };
}
