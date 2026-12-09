import { supabase } from '../lib/supabase';
import { sanitizarError } from '../lib/errorUtils';
import type {
  ActualizarLoteInput,
  NuevoLoteInput,
  TbLote,
} from '../types/agro';

const TABLE_NAME = 'tbLote';

const normalizarLote = (raw: TbLote): TbLote => ({
  ...raw,
  LotTam: Number(raw.LotTam ?? 0),
});

export async function listarLotes(): Promise<TbLote[]> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('FecReg', { ascending: false });

  if (error) {
    throw new Error(sanitizarError(error, 'Error al cargar lotes.'));
  }

  return (data ?? []).map((item) => normalizarLote(item as TbLote));
}

export async function crearLote(input: NuevoLoteInput): Promise<TbLote> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert([input])
    .select()
    .single();

  if (error) {
    throw new Error(sanitizarError(error, 'No se pudo registrar el lote.'));
  }

  return normalizarLote(data as TbLote);
}

export async function actualizarLote(
  codLot: string,
  cambios: ActualizarLoteInput
): Promise<TbLote> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update(cambios)
    .eq('CodLot', codLot)
    .select()
    .single();

  if (error) {
    throw new Error(sanitizarError(error, 'No se pudo actualizar el lote.'));
  }

  return normalizarLote(data as TbLote);
}

export async function eliminarLote(codLot: string): Promise<void> {
  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('CodLot', codLot);

  if (error) {
    throw new Error(sanitizarError(error, 'No se pudo eliminar el lote.'));
  }
}
