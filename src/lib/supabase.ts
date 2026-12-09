import { createClient } from '@supabase/supabase-js';
import { sanitizarError } from './errorUtils';
import type {
  TbEmpresas,
  TbEntregas,
  TbInventario,
  TbLote,
  TbProducto,
  TbTransportistas,
  TbUsuarios,
} from '../types/agro';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Faltan variables de entorno VITE_SUPABASE_URL o VITE_SUPABASE_PUBLISHABLE_KEY.'
  );
}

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
  const [
    resUsuarios,
    resTransportistas,
    resEmpresas,
    resProductos,
    resLotes,
    resInventario,
    resEntregas,
  ] = await Promise.all([
    supabase
      .from('tbUsuarios')
      .select('*')
      .order('NomUsu', { ascending: true }),
    supabase
      .from('tbTransportistas')
      .select('*')
      .order('NomTransp', { ascending: true }),
    supabase
      .from('tbEmpresas')
      .select('*')
      .order('NomEmp', { ascending: true }),
    supabase
      .from('tbProducto')
      .select('*')
      .order('FecReg', { ascending: false }),
    supabase
      .from('tbLote')
      .select('*')
      .order('FecReg', { ascending: false }),
    supabase
      .from('tbInventario')
      .select('*')
      .order('FecReg', { ascending: false }),
    supabase
      .from('tbEntregas')
      .select('*')
      .order('FecEntr', { ascending: false }),
  ]);

  const rawError =
    resUsuarios.error ||
    resTransportistas.error ||
    resEmpresas.error ||
    resProductos.error ||
    resLotes.error ||
    resInventario.error ||
    resEntregas.error ||
    null;

  const error = rawError
    ? sanitizarError(rawError, 'Error al sincronizar los datos.')
    : null;

  const usuarios = (resUsuarios.data ?? []) as TbUsuarios[];
  const transportistas = (resTransportistas.data ?? []) as TbTransportistas[];
  const empresas = (resEmpresas.data ?? []) as TbEmpresas[];
  const productos = (resProductos.data ?? []) as TbProducto[];
  const lotes = (resLotes.data ?? []).map((l) => ({
    ...(l as TbLote),
    LotTam: Number(l.LotTam ?? 0),
  }));
  const inventario = (resInventario.data ?? []).map((inv) => ({
    ...(inv as TbInventario),
    CantPro: String(inv.CantPro ?? '0'),
  }));
  const entregas = (resEntregas.data ?? []).map((e) => ({
    ...(e as TbEntregas),
    CantEntr: Number(e.CantEntr ?? 0),
  }));

  return {
    usuarios,
    transportistas,
    empresas,
    productos,
    lotes,
    inventario,
    entregas,
    error,
  };
}
