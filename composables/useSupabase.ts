import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cliente: SupabaseClient | null = null;

export function useSupabase(): SupabaseClient {
  if (!cliente) {
    const { public: cfg } = useRuntimeConfig();
    cliente = createClient(cfg.supabaseUrl, cfg.supabaseKey);
  }
  return cliente;
}
