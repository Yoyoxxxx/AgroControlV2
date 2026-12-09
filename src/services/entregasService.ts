import { supabase } from '../lib/supabase';
import { sanitizarError } from '../lib/errorUtils';
import type {
  ActualizarEntregaInput,
  NuevaEntregaInput,
  TbEntregas,
} from '../types/agro';

const TABLE_NAME = 'tbEntregas';

const normalizarEntrega = (raw: TbEntregas): TbEntregas => ({
  ...raw,
  CantEntr: Number(raw.CantEntr ?? 0),
});

export async function listarEntregas(): Promise<TbEntregas[]> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('FecEntr', { ascending: false });

  if (error) {
    throw new Error(sanitizarError(error, 'Error al cargar entregas.'));
  }

  return (data ?? []).map((item) => normalizarEntrega(item as TbEntregas));
}

export async function obtenerEntregaPorCodigo(
  codEntr: string
): Promise<TbEntregas | null> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .eq('CodEntr', codEntr)
    .maybeSingle();

  if (error) {
    throw new Error(sanitizarError(error, 'Error al consultar la entrega.'));
  }

  return data ? normalizarEntrega(data as TbEntregas) : null;
}

export async function crearEntrega(
  input: NuevaEntregaInput
): Promise<TbEntregas> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert([input])
    .select()
    .single();

  if (error) {
    throw new Error(sanitizarError(error, 'No se pudo registrar la entrega.'));
  }

  return normalizarEntrega(data as TbEntregas);
}

export async function actualizarEntrega(
  codEntr: string,
  cambios: ActualizarEntregaInput
): Promise<TbEntregas> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update(cambios)
    .eq('CodEntr', codEntr)
    .select()
    .single();

  if (error) {
    throw new Error(sanitizarError(error, 'No se pudo actualizar la entrega.'));
  }

  return normalizarEntrega(data as TbEntregas);
}

export async function eliminarEntrega(codEntr: string): Promise<void> {
  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('CodEntr', codEntr);

  if (error) {
    throw new Error(sanitizarError(error, 'No se pudo eliminar la entrega.'));
  }
}
