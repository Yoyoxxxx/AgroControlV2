import { createClient } from '@supabase/supabase-js';
import type { TabEntregas, TabProducto, TabUsuario } from '../types/agro';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  'https://rkiswweoeqfphwlmlrkw.supabase.co';

const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_JxfW8HEH1KR7r7IA07CAVQ_dUHcu_yz';

export const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Cliente secundario sin persistencia de sesión para registrar cuentas en
 * Supabase Auth desde el módulo de Personal sin cerrar la sesión actual.
 */
export const supabaseSinSesion = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

export async function fetchAgroTablas() {
  const [resUsuarios, resProductos, resEntregas] = await Promise.all([
    supabase
      .from('TabUsuario')
      .select('*')
      .order('NombUsuario', { ascending: true }),
    supabase
      .from('TabProducto')
      .select('*')
      .order('FechReg', { ascending: false }),
    supabase
      .from('TabEntregas')
      .select('*')
      .order('FechEntrega', { ascending: false }),
  ]);

  const error =
    resUsuarios.error?.message ||
    resProductos.error?.message ||
    resEntregas.error?.message ||
    null;

  const usuarios = (resUsuarios.data ?? []) as TabUsuario[];
  const productos = (resProductos.data ?? []).map((p) => ({
    ...(p as TabProducto),
    CantProducto: Number(p.CantProducto),
  }));
  const entregas = (resEntregas.data ?? []).map((e) => ({
    ...(e as TabEntregas),
    CantEntrega: Number(e.CantEntrega),
  }));

  return { usuarios, productos, entregas, error };
}
