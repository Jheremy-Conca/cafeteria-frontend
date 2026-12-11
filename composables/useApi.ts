/** Llama a la api. Con `auth: true` agrega el token de la sesión de Supabase. */
export async function api<T>(
  ruta: string,
  opciones: { method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'; body?: unknown; auth?: boolean } = {},
): Promise<T> {
  const { public: cfg } = useRuntimeConfig();
  const headers: Record<string, string> = {};
  if (opciones.auth) {
    const { data } = await useSupabase().auth.getSession();
    if (data.session) headers.Authorization = `Bearer ${data.session.access_token}`;
  }
  return $fetch<T>(ruta, {
    baseURL: cfg.apiUrl,
    method: opciones.method ?? 'GET',
    body: opciones.body as Record<string, unknown> | undefined,
    headers,
  });
}
