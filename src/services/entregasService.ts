import { supabase } from '../lib/supabase';
import type {
  ActualizarEntregaInput,
  NuevaEntregaInput,
  TabEntregas,
} from '../types/agro';

const TABLE_NAME = 'TabEntregas';

const normalizarEntrega = (raw: TabEntregas): TabEntregas => ({
  ...raw,
  CantEntrega: Number(raw.CantEntrega),
});

export async function listarEntregas(): Promise<TabEntregas[]> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('FechEntrega', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((item) => normalizarEntrega(item as TabEntregas));
}

export async function obtenerEntregaPorCodigo(
  codEntregas: string
): Promise<TabEntregas | null> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .eq('CodEntregas', codEntregas)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ? normalizarEntrega(data as TabEntregas) : null;
}

export async function crearEntrega(
  input: NuevaEntregaInput
): Promise<TabEntregas> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert([input])
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return normalizarEntrega(data as TabEntregas);
}

export async function actualizarEntrega(
  codEntregas: string,
  cambios: ActualizarEntregaInput
): Promise<TabEntregas> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update(cambios)
    .eq('CodEntregas', codEntregas)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return normalizarEntrega(data as TabEntregas);
}

export async function eliminarEntrega(codEntregas: string): Promise<void> {
  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('CodEntregas', codEntregas);

  if (error) {
    throw new Error(error.message);
  }
}

